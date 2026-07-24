import type { AuthPrincipal } from '../../../auth/types/auth.types';
import { SearchCacheManager } from '../cache/SearchCacheManager';
import type { SearchRequestDTO } from '../dto/SearchRequestDTO';
import { SearchResponseDTO } from '../dto/SearchResponseDTO';
import { SuggestionDTO } from '../dto/SuggestionDTO';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { PermissionEngine } from '../permissions/PermissionEngine';
import { RankingEngine } from '../ranking/RankingEngine';
import type { SearchRepository } from '../repositories/SearchRepository';

/**
 * Service coordinating permissions verification, query filters, search cache, and result ranking.
 * 
 * TODO: Support search query triggers in Sprint 2.
 */
export class SearchService {
  private readonly permissionEngine = new PermissionEngine();
  private readonly rankingEngine = new RankingEngine();
  private readonly cacheManager = new SearchCacheManager();

  constructor(
    private readonly searchRepository: SearchRepository,
    private readonly provider: ISearchProvider,
  ) {}

  public async search(
    principal: AuthPrincipal,
    request: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    const startTime = Date.now();
    const cacheKey = `search:${principal.userId}:${JSON.stringify(request)}`;

    // Cache lookup
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    // Execute query delegate on the provider
    const query = {
      term: request.query,
      filters: request.filters,
      options: request.options,
    };
    const rawResults = await this.provider.search(query);

    // Apply authorization filter
    const authorizedResults = [];
    for (const res of rawResults) {
      const allowed = await this.permissionEngine.authorizeSearch(
        principal,
        res.entityType,
        res.payload,
      );
      if (allowed) authorizedResults.push(res);
    }

    // Rank results
    const rankedResults = await this.rankingEngine.rank(
      authorizedResults,
      request.options?.rankingStrategy,
    );

    // Log query activity
    await this.searchRepository.logQuery(principal.userId, request.query, rankedResults.length);

    const response = new SearchResponseDTO();
    response.results = rankedResults;
    response.totalHits = rankedResults.length;
    response.latencyMs = Date.now() - startTime;
    response.cached = false;

    // Cache search results page
    await this.cacheManager.set(cacheKey, response);

    return response;
  }

  public async getSuggestions(term: string): Promise<SuggestionDTO> {
    const items = await this.provider.suggest(term);
    const dto = new SuggestionDTO();
    dto.term = term;
    dto.suggestions = items;
    return dto;
  }
}
