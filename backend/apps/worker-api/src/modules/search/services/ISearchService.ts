import type { AuthPrincipal } from '../../../auth/types/auth.types';
import type { SearchRequestDTO } from '../dto/SearchRequestDTO';
import type { SearchResponseDTO } from '../dto/SearchResponseDTO';
import type { SuggestionDTO } from '../dto/SuggestionDTO';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

export interface ISearchService {
  search(principal: AuthPrincipal, dto: SearchRequestDTO): Promise<SearchResponseDTO>;
  searchEntity(
    principal: AuthPrincipal,
    entity: string,
    dto: SearchRequestDTO,
  ): Promise<SearchResponseDTO>;
  getSuggestions(term: string): Promise<SuggestionDTO>;
  searchTrending(limit: number): Promise<TrendingSearchDTO[]>;
  searchRecent(userId: string, limit: number): Promise<RecentSearchDTO[]>;
  healthCheck(): Promise<boolean>;
  reindexEntity(entityType: string, entityId: string): Promise<void>;
  rebuildIndex(): Promise<void>;
}
