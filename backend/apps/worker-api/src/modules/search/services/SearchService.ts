import type { AuthPrincipal } from '../../../auth/types/auth.types';
import { SearchCacheManager } from '../cache/SearchCacheManager';
import type { CacheManager } from '../cache/CacheManager';
import type { SearchRequestDTO } from '../dto/SearchRequestDTO';
import { SearchResponseDTO, type SearchPagination } from '../dto/SearchResponseDTO';
import { SuggestionDTO } from '../dto/SuggestionDTO';
import { SearchProviderFactory } from '../factories/SearchProviderFactory';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { PermissionEngine } from '../permissions/PermissionEngine';
import { RankingEngine } from '../ranking/RankingEngine';
import { SuggestionRepository } from '../suggestions/SuggestionRepository';
import { SuggestionService } from '../suggestions/SuggestionService';
import { SuggestionConfiguration } from '../suggestions/SuggestionConfiguration';
import { FilterEngine } from '../filters/FilterEngine';
import type { SearchRepository } from '../repositories/SearchRepository';
import { AnalyticsService } from '../analytics/AnalyticsService';
import { SearchEventDispatcher } from '../events/SearchEventDispatcher';
import { ConfigurationService } from '../config/ConfigurationService';
import { type LoggerService, Logger } from '../../../lib/logger/logger.service';
import { PerformanceMonitor } from '../performance/PerformanceMonitor';
import { RequestDeduplicator } from '../performance/RequestDeduplicator';
import { NormalizationUtils } from '../utils/NormalizationUtils';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';
import {
  SearchError,
  SearchInvalidQueryError,
  SearchUnsupportedProviderError,
  SearchRepositoryUnavailableError,
  SearchRankingUnavailableError,
  SearchPermissionDeniedError,
  SearchCacheUnavailableError,
  SearchUnknownEntityError,
  SearchTimeoutError,
  SearchConfigurationError,
} from '../errors/SearchErrors';

import { ISearchService } from './ISearchService';

/**
 * Enterprise Search Service Layer coordinating permissions verification,
 * query filtering, caching, ranking, analytics, and lifecycle event dispatches.
 */
export class SearchService implements ISearchService {
  private readonly searchRepository: SearchRepository;
  private readonly rankingEngine: RankingEngine;
  private readonly filterEngine: FilterEngine;
  private readonly permissionEngine: PermissionEngine;
  private readonly cacheManager: SearchCacheManager;
  private readonly analyticsService: AnalyticsService;
  private readonly eventDispatcher: SearchEventDispatcher;
  private readonly configService: ConfigurationService;
  private readonly logger: LoggerService;
  private readonly performanceMonitor: PerformanceMonitor;
  private readonly requestDeduplicator: RequestDeduplicator;

  constructor(
    searchRepository: SearchRepository,
    rankingEngineOrProvider?: RankingEngine | ISearchProvider | string,
    filterEngineOrCache?: FilterEngine | SearchCacheManager,
    permissionEngine?: PermissionEngine,
    cacheManager?: SearchCacheManager | CacheManager,
    analyticsService?: AnalyticsService,
    eventDispatcher?: SearchEventDispatcher,
    configService?: ConfigurationService,
    logger?: LoggerService,
    performanceMonitor?: PerformanceMonitor,
    requestDeduplicator?: RequestDeduplicator,
  ) {
    this.searchRepository = searchRepository;

    // Detect if we are using the legacy constructor signature:
    // (searchRepository, providerOrName, cacheManager)
    const isLegacy =
      (rankingEngineOrProvider &&
        (typeof rankingEngineOrProvider === 'string' || 'search' in rankingEngineOrProvider)) ||
      (filterEngineOrCache && filterEngineOrCache instanceof SearchCacheManager);

    if (isLegacy) {
      // Resolve legacy parameters
      const provider =
        typeof rankingEngineOrProvider === 'string'
          ? SearchProviderFactory.getProvider(rankingEngineOrProvider)
          : (rankingEngineOrProvider as ISearchProvider) || SearchProviderFactory.getProvider();

      if (provider && this.searchRepository) {
        (this.searchRepository as any).provider = provider;
      }

      const legacyCache =
        (filterEngineOrCache instanceof SearchCacheManager ? filterEngineOrCache : undefined) ||
        (cacheManager instanceof SearchCacheManager ? cacheManager : new SearchCacheManager());

      this.rankingEngine = new RankingEngine();
      this.filterEngine = new FilterEngine();
      this.permissionEngine = new PermissionEngine();
      this.cacheManager = legacyCache;
      this.analyticsService = analyticsService || new AnalyticsService();
      this.eventDispatcher = eventDispatcher || new SearchEventDispatcher();
      this.configService = configService || new ConfigurationService();
      this.logger = logger || Logger;
      this.performanceMonitor = performanceMonitor || new PerformanceMonitor(Logger);
      this.requestDeduplicator = requestDeduplicator || new RequestDeduplicator();
    } else {
      // Standard DI path
      this.rankingEngine = (rankingEngineOrProvider as RankingEngine) || new RankingEngine();
      this.filterEngine = (filterEngineOrCache as FilterEngine) || new FilterEngine();
      this.permissionEngine = permissionEngine || new PermissionEngine();

      if (cacheManager) {
        this.cacheManager =
          cacheManager instanceof SearchCacheManager
            ? cacheManager
            : new SearchCacheManager(cacheManager);
      } else {
        this.cacheManager = new SearchCacheManager();
      }

      this.analyticsService = analyticsService || new AnalyticsService();
      this.eventDispatcher = eventDispatcher || new SearchEventDispatcher();
      this.configService = configService || new ConfigurationService();
      this.logger = logger || Logger;
      this.performanceMonitor = performanceMonitor || new PerformanceMonitor(Logger);
      this.requestDeduplicator = requestDeduplicator || new RequestDeduplicator();
    }
  }

  /**
   * Main Search entry point orchestrating complete enterprise query pipeline.
   */
  public async search(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    const startTime = Date.now();
    this.performanceMonitor.start();
    const eventId = `evt_${crypto.randomUUID()}`;

    // 1. Dispatch SearchStarted event
    await this.eventDispatcher.dispatch({
      eventId,
      eventName: 'SearchStarted',
      entityType: 'query',
      entityId: 'all',
      timestamp: startTime,
      action: 'publish',
      metadata: { query: request?.query, userId: principal.userId },
    });

    try {
      // 2. Validate request
      if (!request) {
        throw new SearchInvalidQueryError('Search request configuration is null or undefined.');
      }
      if (!request.query || request.query.trim().length === 0) {
        throw new SearchInvalidQueryError('Search query term must be provided.');
      }

      // 3. Normalize search text
      const normalizedQuery = NormalizationUtils.normalizeQuery(request.query);

      // 4. Load configuration (using config service check)
      const providerName = this.configService.get('SEARCH_PROVIDER');
      const trackingEnabled = this.configService.get('SEARCH_ANALYTICS');

      if (trackingEnabled) {
        await this.analyticsService.trackSearchInitiated(normalizedQuery, principal.userId);
      }

      // 5. Check permissions (pre-validation)
      const generalAuth = await this.permissionEngine.authorizeSearch(principal, 'search_query', {
        query: normalizedQuery,
      });
      if (!generalAuth) {
        throw new SearchPermissionDeniedError('Principal is not authorized to query search index.');
      }

      // 6. Apply filters
      const appliedFilters = this.filterEngine.buildFilters(request.filters || {});

      // Decode cursor if present
      let resolvedOffset = request.options?.offset || 0;
      const cursor = request.options?.cursor;
      if (cursor) {
        try {
          const decoded = JSON.parse(atob(cursor));
          if (typeof decoded.offset === 'number') {
            resolvedOffset = decoded.offset;
          }
        } catch (err) {
          this.logger.warn('Failed to decode search cursor', { cursor, error: err });
        }
      }

      // 7. Check cache
      const cacheKey = `search:${principal.userId}:${normalizedQuery}:${JSON.stringify(appliedFilters)}:${request.options?.limit || 10}:${resolvedOffset}`;
      let cachedResponse: SearchResponseDTO | null = null;
      try {
        cachedResponse = await this.cacheManager.get(cacheKey);
        this.performanceMonitor.setCacheHit(!!cachedResponse);
      } catch (err) {
        this.logger.warn('SearchCacheManager unavailable during lookup', {
          error: (err as Error).message,
        });
      }

      if (cachedResponse) {
        const executionTimeMs = Date.now() - startTime;
        cachedResponse.cached = true;
        cachedResponse.latencyMs = executionTimeMs;
        cachedResponse.executionTimeMs = executionTimeMs;

        // Record Analytics
        if (trackingEnabled) {
          await this.analyticsService.trackSearchCompleted(
            normalizedQuery,
            principal.userId,
            executionTimeMs,
            cachedResponse.results.length,
            providerName,
          );
        }

        // Dispatch Completed event
        await this.eventDispatcher.dispatch({
          eventId,
          eventName: 'SearchCompleted',
          entityType: 'query',
          entityId: 'all',
          timestamp: Date.now(),
          action: 'publish',
          metadata: {
            query: normalizedQuery,
            resultsCount: cachedResponse.results.length,
            cached: true,
          },
        });

        this.performanceMonitor.finish();
        return cachedResponse;
      }

      // 8. Call repository
      let rawResults;
      try {
        rawResults = await this.requestDeduplicator.run(cacheKey, async () => {
          return await this.searchRepository.search({
            term: normalizedQuery,
            filters: appliedFilters,
            options: request.options,
          });
        });
      } catch (err) {
        throw new SearchRepositoryUnavailableError(
          `Repository search failed: ${(err as Error).message}`,
        );
      }

      // 9. Check permissions on individual results (post-authorization)
      const authorizedResults = [];
      for (const res of rawResults) {
        const allowed = await this.permissionEngine.authorizeSearch(
          principal,
          res.entityType,
          res.payload,
        );
        if (allowed) {
          authorizedResults.push(res);
        }
      }

      // 10. Rank results
      let rankedResults = [];
      try {
        rankedResults = await this.rankingEngine.rank(
          authorizedResults,
          request.options?.rankingStrategy,
          {
            query: normalizedQuery,
            userRole: principal.roles && principal.roles[0],
            filters: appliedFilters,
            requestedEntity: request.filters?.entityType,
            searchTimestamp: startTime,
          },
        );
      } catch (err) {
        throw new SearchRankingUnavailableError(`Ranking engine failed: ${(err as Error).message}`);
      }

      // 11. Generate metadata and standardized response builder
      const executionTimeMs = Date.now() - startTime;
      const limit = request.options?.limit || 10;
      const offset = resolvedOffset;
      const totalHits = rankedResults.length;
      const hasMore = offset + limit < totalHits;

      let nextCursor: string | undefined;
      if (hasMore) {
        nextCursor = btoa(JSON.stringify({ offset: offset + limit }));
      }

      const pagination: SearchPagination = {
        limit,
        offset,
        totalHits,
        hasMore,
        cursor,
        nextCursor,
      };

      const warnings: string[] = [];
      if (rawResults.length > authorizedResults.length) {
        warnings.push('Some search matches were filtered out due to access restrictions.');
      }

      const response = new SearchResponseDTO({
        results: rankedResults.slice(offset, offset + limit),
        totalHits,
        latencyMs: executionTimeMs,
        executionTimeMs,
        cached: false,
        provider: providerName,
        pagination,
        metadata: {
          originalQuery: request.query,
          normalizedQuery,
        },
        appliedFilters,
        warnings,
      });

      // 12. Save to cache
      try {
        await this.cacheManager.set(cacheKey, response);
      } catch (err) {
        this.logger.warn('SearchCacheManager unavailable during write', {
          error: (err as Error).message,
        });
      }

      // 13. Record analytics
      if (trackingEnabled) {
        await this.analyticsService.trackSearchCompleted(
          normalizedQuery,
          principal.userId,
          executionTimeMs,
          response.results.length,
          providerName,
        );
      }

      // 14. Dispatch SearchCompleted event
      await this.eventDispatcher.dispatch({
        eventId,
        eventName: 'SearchCompleted',
        entityType: 'query',
        entityId: 'all',
        timestamp: Date.now(),
        action: 'publish',
        metadata: { query: normalizedQuery, resultsCount: response.results.length, cached: false },
      });

      this.performanceMonitor.finish();
      return response;
    } catch (err) {
      const error = err instanceof SearchError ? err : new SearchError((err as Error).message);

      // Dispatch SearchFailed event
      await this.eventDispatcher.dispatch({
        eventId,
        eventName: 'SearchFailed',
        entityType: 'query',
        entityId: 'all',
        timestamp: Date.now(),
        action: 'publish',
        metadata: { error: error.message, code: error.code },
      });

      this.logger.error('SearchService.search pipeline failed', {
        error: error.message,
        code: error.code,
      });
      throw error;
    }
  }

  /**
   * Search within a specific entity index type.
   */
  public async searchEntity(
    principal: AuthPrincipal,
    entityType: string,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    const validEntities = [
      'note',
      'notes',
      'assignment',
      'assignments',
      'question',
      'question_bank',
      'questions',
      'teacher',
      'teachers',
      'student',
      'students',
      'subject',
      'subjects',
      'university',
      'universities',
      'college',
      'colleges',
    ];

    if (!validEntities.includes(entityType.toLowerCase())) {
      throw new SearchUnknownEntityError(`Unknown search entity type requested: ${entityType}`);
    }

    const filters = request.filters || {};
    filters.entityTypes = [entityType];
    request.filters = filters;

    return this.search(principal, request);
  }

  public async searchNotes(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'note', request);
  }

  public async searchAssignments(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'assignment', request);
  }

  public async searchQuestionBank(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'question', request);
  }

  public async searchTeachers(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'teacher', request);
  }

  public async searchStudents(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'student', request);
  }

  public async searchSubjects(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'subject', request);
  }

  public async searchUniversities(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'university', request);
  }

  public async searchColleges(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.searchEntity(principal, 'college', request);
  }

  /**
   * Get recent search queries for a specific user.
   */
  public async searchRecent(userId: string, limit = 5): Promise<RecentSearchDTO[]> {
    try {
      return await this.searchRepository.getRecentSearches(userId, limit);
    } catch (err) {
      this.logger.error('SearchService.searchRecent failed', { error: (err as Error).message });
      throw err;
    }
  }

  /**
   * Get platform-wide trending search queries.
   */
  public async searchTrending(limit = 5): Promise<TrendingSearchDTO[]> {
    try {
      return await this.searchRepository.getTrendingSearches(limit);
    } catch (err) {
      this.logger.error('SearchService.searchTrending failed', { error: (err as Error).message });
      throw err;
    }
  }

  /**
   * Get auto-completion suggestions for a prefix term.
   */
  public async searchSuggestions(term: string): Promise<SuggestionDTO> {
    try {
      const normalizedTerm = NormalizationUtils.normalizeQuery(term);
      const suggestRepo = new SuggestionRepository(this.searchRepository);
      const config = new SuggestionConfiguration(
        this.configService.getConfig ? (this.configService.getConfig() as any) : undefined,
      );
      const service = new SuggestionService(suggestRepo, this.cacheManager, config, this.logger);
      const result = await service.getSuggestions(normalizedTerm, {});

      const dto = new SuggestionDTO();
      dto.term = term;
      dto.suggestions = result.suggestions.map((s) => ({
        text: s.text,
        score: s.score || 1.0,
        highlightedText: s.highlightedText || s.text,
      }));

      return dto;
    } catch (err) {
      this.logger.error('SearchService.searchSuggestions failed', {
        error: (err as Error).message,
      });
      throw err;
    }
  }

  /**
   * Health check for active provider and database connections.
   */
  public async healthCheck(): Promise<boolean> {
    try {
      return await this.searchRepository.checkHealth();
    } catch (err) {
      this.logger.error('SearchService.healthCheck failed', { error: (err as Error).message });
      return false;
    }
  }

  /**
   * Trigger index rebuild process.
   */
  public async rebuildIndex(): Promise<void> {
    const startTime = Date.now();
    const eventId = `evt_${crypto.randomUUID()}`;
    try {
      this.logger.info('SearchService.rebuildIndex triggered');

      await this.eventDispatcher.dispatch({
        eventId,
        eventName: 'IndexRebuildRequested',
        entityType: 'index',
        entityId: 'all',
        timestamp: startTime,
        action: 'publish',
        metadata: { triggeredBy: 'SearchService' },
      });

      await this.searchRepository.triggerIndexRebuild();

      this.logger.info('SearchService.rebuildIndex completed successfully', {
        durationMs: Date.now() - startTime,
      });
    } catch (err) {
      this.logger.error('SearchService.rebuildIndex failed', { error: (err as Error).message });
      throw err;
    }
  }

  /**
   * Trigger re-indexing request for a specific entity.
   */
  public async reindexEntity(entityType: string, entityId: string): Promise<void> {
    const startTime = Date.now();
    const eventId = `evt_${crypto.randomUUID()}`;
    try {
      this.logger.info('SearchService.reindexEntity triggered', { entityType, entityId });

      await this.eventDispatcher.dispatch({
        eventId,
        eventName: 'EntityReindexed',
        entityType,
        entityId,
        timestamp: startTime,
        action: 'update',
        metadata: { triggeredBy: 'SearchService', entityType, entityId },
      });

      // Delegate update to repository
      await this.searchRepository.updateIndexEntry(entityId, { entityType });

      this.logger.info('SearchService.reindexEntity completed successfully', {
        entityType,
        entityId,
        durationMs: Date.now() - startTime,
      });
    } catch (err) {
      this.logger.error('SearchService.reindexEntity failed', {
        entityType,
        entityId,
        error: (err as Error).message,
      });
      throw err;
    }
  }

  /**
   * Legacy compatibility method mapping suggestions.
   */
  public async getSuggestions(term: string): Promise<SuggestionDTO> {
    return this.searchSuggestions(term);
  }
}
