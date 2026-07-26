import { describe, expect, it, vi, beforeEach } from 'vitest';
import { SearchService } from '../services/SearchService';
import type { SearchRepository } from '../repositories/SearchRepository';
import type { RankingEngine } from '../ranking/RankingEngine';
import type { FilterEngine } from '../filters/FilterEngine';
import type { PermissionEngine } from '../permissions/PermissionEngine';
import { SearchCacheManager } from '../cache/SearchCacheManager';
import { CacheManager } from '../cache/CacheManager';
import type { AnalyticsService } from '../analytics/AnalyticsService';
import type { SearchEventDispatcher } from '../events/SearchEventDispatcher';
import type { ConfigurationService } from '../config/ConfigurationService';
import { Logger } from '../../../lib/logger/logger.service';
import { NormalizationUtils } from '../utils/NormalizationUtils';
import { SearchResponseDTO } from '../dto/SearchResponseDTO';
import { SearchRequestDTO } from '../dto/SearchRequestDTO';
import { SearchDIContainer } from '../di/SearchDIContainer';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import type { AuthPrincipal } from '../../../auth/types/auth.types';
import {
  SearchInvalidQueryError,
  SearchPermissionDeniedError,
  SearchRepositoryUnavailableError,
  SearchUnknownEntityError,
} from '../errors/SearchErrors';

describe('Enterprise Search Service Layer', () => {
  let mockRepository: SearchRepository;
  let mockRankingEngine: RankingEngine;
  let mockFilterEngine: FilterEngine;
  let mockPermissionEngine: PermissionEngine;
  let mockCacheManager: SearchCacheManager;
  let mockAnalyticsService: AnalyticsService;
  let mockEventDispatcher: SearchEventDispatcher;
  let mockConfigService: ConfigurationService;

  const mockPrincipal: AuthPrincipal = {
    userId: 'usr_test_123',
    roles: ['teacher'],
    permissions: [],
  };

  beforeEach(() => {
    // 1. Mock Repository
    mockRepository = {
      search: vi.fn().mockResolvedValue([
        { id: 'res_1', entityType: 'note', title: 'Calculus Notes', score: 1.5, payload: {} },
        {
          id: 'res_2',
          entityType: 'assignment',
          title: 'Algebra Homework',
          score: 1.2,
          payload: {},
        },
      ]),
      getRecentSearches: vi
        .fn()
        .mockResolvedValue([{ query: 'calculus', timestamp: new Date().toISOString() }]),
      getTrendingSearches: vi.fn().mockResolvedValue([{ query: 'algebra', count: 42 }]),
      getSuggestions: vi.fn().mockResolvedValue([{ text: 'limit', score: 10 }]),
      checkHealth: vi.fn().mockResolvedValue(true),
      triggerIndexRebuild: vi.fn().mockResolvedValue(undefined),
      updateIndexEntry: vi.fn().mockResolvedValue(undefined),
    } as unknown as SearchRepository;

    // 2. Mock Ranking Engine
    mockRankingEngine = {
      rank: vi.fn().mockImplementation((results: ISearchResult[]) => {
        return Promise.resolve([...results].sort((a, b) => b.score - a.score));
      }),
    } as unknown as RankingEngine;

    // 3. Mock Filter Engine
    mockFilterEngine = {
      buildFilters: vi.fn().mockImplementation((filters) => filters),
    } as unknown as FilterEngine;

    // 4. Mock Permission Engine
    mockPermissionEngine = {
      authorizeSearch: vi.fn().mockResolvedValue(true),
    } as unknown as PermissionEngine;

    // 5. Mock Cache Provider & Cache Manager
    const cacheStore = new Map<string, any>();
    const mockCacheProvider = {
      name: 'mock',
      get: vi.fn().mockImplementation((key) => Promise.resolve(cacheStore.get(key) || null)),
      set: vi.fn().mockImplementation((key, val) => {
        cacheStore.set(key, val);
        return Promise.resolve();
      }),
      delete: vi.fn().mockImplementation((key) => {
        cacheStore.delete(key);
        return Promise.resolve();
      }),
      clear: vi.fn().mockImplementation(() => {
        cacheStore.clear();
        return Promise.resolve();
      }),
      healthCheck: vi.fn().mockResolvedValue(true),
    };
    mockCacheManager = new SearchCacheManager(mockCacheProvider);

    // 6. Mock Analytics
    mockAnalyticsService = {
      trackSearch: vi.fn().mockResolvedValue(undefined),
      trackSearchInitiated: vi.fn().mockResolvedValue(undefined),
      trackSearchCompleted: vi.fn().mockResolvedValue(undefined),
    } as unknown as AnalyticsService;

    // 7. Mock Event Dispatcher
    mockEventDispatcher = {
      dispatch: vi.fn().mockResolvedValue(undefined),
    } as unknown as SearchEventDispatcher;

    // 8. Mock Configuration Service
    mockConfigService = {
      get: vi.fn().mockImplementation((key) => {
        if (key === 'SEARCH_PROVIDER') return 'd1';
        if (key === 'SEARCH_CACHE_PROVIDER') return 'memory';
        return true;
      }),
      getConfig: vi.fn().mockReturnValue({}),
    } as unknown as ConfigurationService;
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Normalization Tests (Task 4)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Normalization Layer', () => {
    it('should trim whitespace and remove duplicate spaces', () => {
      const input = '   calculus    limits  ';
      expect(NormalizationUtils.trim(input)).toBe('calculus    limits');
      expect(NormalizationUtils.removeDuplicateSpaces(input)).toBe(' calculus limits ');
    });

    it('should lowercase and normalize unicode/accents', () => {
      const input = 'Café Fûts';
      const normalized = NormalizationUtils.normalizeQuery(input);
      expect(normalized).toBe('cafe futs');
    });

    it('should prepare tokens correctly splitting on punctuation', () => {
      const input = 'math-algebra,calculus:limits';
      const tokens = NormalizationUtils.prepareTokens(input);
      expect(tokens).toEqual(['math', 'algebra', 'calculus', 'limits']);
    });

    it('should support stemming/synonyms/multilingual placeholders', () => {
      expect(NormalizationUtils.stem('running')).toBe('running');
      expect(NormalizationUtils.expandSynonyms(['calculus'])).toEqual(['calculus']);
      expect(NormalizationUtils.translateMultilingual('hello')).toBe('hello');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Dependency Injection Tests (Task 2)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Dependency Injection', () => {
    it('should instantiate SearchService using injected dependencies', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'calculus';

      const response = await service.search(mockPrincipal, request);
      expect(response).toBeInstanceOf(SearchResponseDTO);
      expect(mockRepository.search).toHaveBeenCalled();
      expect(mockRankingEngine.rank).toHaveBeenCalled();
    });

    it('should resolve and wire up via SearchDIContainer', () => {
      const di = SearchDIContainer.getDependencies({
        SEARCH_PROVIDER: 'd1',
        SEARCH_CACHE_PROVIDER: 'memory',
      } as any);

      expect(di.searchRepository).toBeDefined();
      expect(di.rankingEngine).toBeDefined();
      expect(di.filterEngine).toBeDefined();
      expect(di.cacheManager).toBeDefined();
      expect(di.analyticsService).toBeDefined();
      expect(di.eventDispatcher).toBeDefined();
      expect(di.configService).toBeDefined();
    });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 3. Search Workflow & Orchestration Tests (Task 3 & 1)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Search Workflow', () => {
    it('should execute the complete search workflow and return response', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = '  Calculus ';
      request.filters = { entityTypes: ['note'] };
      request.options = { limit: 5, offset: 0 };

      const response = await service.search(mockPrincipal, request);

      expect(response.results).toHaveLength(2);
      expect(response.totalHits).toBe(2);
      expect(response.provider).toBe('d1');
      expect(response.metadata.normalizedQuery).toBe('calculus');
      expect(response.pagination.hasMore).toBe(false);

      // Verify workflow engines invocation
      expect(mockPermissionEngine.authorizeSearch).toHaveBeenCalled();
      expect(mockFilterEngine.buildFilters).toHaveBeenCalledWith({ entityTypes: ['note'] });
      expect(mockRepository.search).toHaveBeenCalledWith({
        term: 'calculus',
        filters: { entityTypes: ['note'] },
        options: { limit: 5, offset: 0 },
      });
      expect(mockRankingEngine.rank).toHaveBeenCalled();
      expect(mockAnalyticsService.trackSearchInitiated).toHaveBeenCalledWith(
        'calculus',
        'usr_test_123',
      );
      expect(mockAnalyticsService.trackSearchCompleted).toHaveBeenCalled();
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'SearchStarted' }),
      );
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'SearchCompleted' }),
      );
    });

    it('should search for specific entity types using helper methods', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'calculus';

      const response = await service.searchNotes(mockPrincipal, request);
      expect(mockFilterEngine.buildFilters).toHaveBeenCalledWith({ entityTypes: ['note'] });
      expect(response.results).toBeDefined();
    });

    it('should throw SearchUnknownEntityError for invalid entity types', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'calculus';

      await expect(service.searchEntity(mockPrincipal, 'invalid_type', request)).rejects.toThrow(
        SearchUnknownEntityError,
      );
    });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. Caching Integration Tests (Task 7)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Caching Integration', () => {
    it('should return cached response on hit and skip repository query', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'caching';

      // 1st Search (Cache Miss)
      const res1 = await service.search(mockPrincipal, request);
      expect(res1.cached).toBe(false);
      expect(mockRepository.search).toHaveBeenCalledTimes(1);

      // Reset repo mocks to check call skipping
      vi.mocked(mockRepository.search).mockClear();

      // 2nd Search (Cache Hit)
      const res2 = await service.search(mockPrincipal, request);
      expect(res2.cached).toBe(true);
      expect(mockRepository.search).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 5. Analytics & Event Integration Tests (Task 8 & 9)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Analytics & Event Integration', () => {
    it('should record analytics and dispatch lifecycle events', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'events';

      await service.search(mockPrincipal, request);

      expect(mockAnalyticsService.trackSearchInitiated).toHaveBeenCalled();
      expect(mockAnalyticsService.trackSearchCompleted).toHaveBeenCalled();
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'SearchStarted' }),
      );
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'SearchCompleted' }),
      );
    });

    it('should dispatch SearchFailed event when query fails validation', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = ''; // Fails validation

      await expect(service.search(mockPrincipal, request)).rejects.toThrow(SearchInvalidQueryError);
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'SearchFailed' }),
      );
    });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 6. Error Handling Tests (Task 6)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Error Handling', () => {
    it('should throw SearchPermissionDeniedError when pre-authorization fails', async () => {
      vi.mocked(mockPermissionEngine.authorizeSearch).mockResolvedValueOnce(false);

      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'secret';

      await expect(service.search(mockPrincipal, request)).rejects.toThrow(
        SearchPermissionDeniedError,
      );
    });

    it('should throw SearchRepositoryUnavailableError when repository fails', async () => {
      vi.mocked(mockRepository.search).mockRejectedValueOnce(new Error('D1 Network Outage'));

      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const request = new SearchRequestDTO();
      request.query = 'calculus';

      await expect(service.search(mockPrincipal, request)).rejects.toThrow(
        SearchRepositoryUnavailableError,
      );
    });
  });

  // ─────────────────────────────────────────────────────────────────────────────
  // 7. Administrative Operations Tests (Task 1)
  // ─────────────────────────────────────────────────────────────────────────────
  describe('Administrative operations', () => {
    it('should run healthCheck, triggerIndexRebuild and reindexEntity', async () => {
      const service = new SearchService(
        mockRepository,
        mockRankingEngine,
        mockFilterEngine,
        mockPermissionEngine,
        mockCacheManager,
        mockAnalyticsService,
        mockEventDispatcher,
        mockConfigService,
        Logger,
      );

      const health = await service.healthCheck();
      expect(health).toBe(true);
      expect(mockRepository.checkHealth).toHaveBeenCalled();

      await service.rebuildIndex();
      expect(mockRepository.triggerIndexRebuild).toHaveBeenCalled();
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'IndexRebuildRequested' }),
      );

      await service.reindexEntity('note', 'note_100');
      expect(mockRepository.updateIndexEntry).toHaveBeenCalledWith('note_100', {
        entityType: 'note',
      });
      expect(mockEventDispatcher.dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ eventName: 'EntityReindexed' }),
      );
    });
  });
});
