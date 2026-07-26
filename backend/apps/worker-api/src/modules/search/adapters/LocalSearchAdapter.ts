// src/modules/search/adapters/LocalSearchAdapter.ts
//
// Standalone Mode Local Adapter for Search Service.
// Used when SEARCH_SERVICE binding is unavailable (downstream Worker not deployed).
// Routes search directly to D1 via the existing SearchService / SearchDIContainer.
//
// To switch back to distributed mode:
//   1. Uncomment the SEARCH_SERVICE binding in wrangler.jsonc
//   2. The SearchController/SearchRoutes will automatically route to RemoteSearchServiceAdapter
//
import type { ISearchService } from '../services/ISearchService';
import { SearchService } from '../services/SearchService';
import { SearchDIContainer } from '../di/SearchDIContainer';
import type { AuthPrincipal } from '../../../auth/types/auth.types';
import type { SearchRequestDTO } from '../dto/SearchRequestDTO';
import type { SearchResponseDTO } from '../dto/SearchResponseDTO';
import type { SuggestionDTO } from '../dto/SuggestionDTO';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

/**
 * LocalSearchAdapter implements ISearchService by routing directly to D1.
 * No remote Worker call is made. All existing SearchService logic (ranking,
 * filtering, caching, analytics) runs in-process.
 *
 * This is the canonical "standalone mode" implementation for the Search domain.
 */
export class LocalSearchAdapter implements ISearchService {
  private readonly inner: SearchService;

  constructor(env: any) {
    const deps = SearchDIContainer.getDependencies(env);
    this.inner = new SearchService(
      deps.searchRepository,
      deps.rankingEngine,
      deps.filterEngine,
      deps.permissionEngine,
      deps.cacheManager,
      deps.analyticsService,
      deps.eventDispatcher,
      deps.configService,
      deps.logger,
    );
  }

  public search(principal: AuthPrincipal, dto: SearchRequestDTO): Promise<SearchResponseDTO> {
    return this.inner.search(principal, dto);
  }

  public searchEntity(
    principal: AuthPrincipal,
    entity: string,
    dto: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.inner.searchEntity(principal, entity, dto);
  }

  public getSuggestions(term: string): Promise<SuggestionDTO> {
    return this.inner.getSuggestions(term);
  }

  public searchTrending(limit: number): Promise<TrendingSearchDTO[]> {
    return this.inner.searchTrending(limit);
  }

  public searchRecent(userId: string, limit: number): Promise<RecentSearchDTO[]> {
    return this.inner.searchRecent(userId, limit);
  }

  public healthCheck(): Promise<boolean> {
    return this.inner.healthCheck();
  }

  public reindexEntity(entityType: string, entityId: string): Promise<void> {
    return this.inner.reindexEntity(entityType, entityId);
  }

  public rebuildIndex(): Promise<void> {
    return this.inner.rebuildIndex();
  }
}
