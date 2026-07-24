import type { SearchRepository } from '../repositories/SearchRepository';

/**
 * suggestions persistence mediator delegating queries to SearchRepository.
 */
export class SuggestionRepository {
  constructor(private readonly searchRepo: SearchRepository) {}

  /**
   * Fetches completion suggestions from active search provider.
   */
  public async getRawSuggestions(term: string): Promise<any[]> {
    return this.searchRepo.getSuggestions(term);
  }

  /**
   * Fetches user historical queries.
   */
  public async getRecentQueries(userId: string, limit = 5): Promise<any[]> {
    return this.searchRepo.getRecentSearches(userId, limit);
  }

  /**
   * Fetches platform-wide trending searches.
   */
  public async getTrendingQueries(limit = 5): Promise<any[]> {
    return this.searchRepo.getTrendingSearches(limit);
  }

  /**
   * Clears user search history logs.
   */
  public async clearRecentQueries(userId: string): Promise<void> {
    if ((this.searchRepo as any).clearRecentSearches) {
      await (this.searchRepo as any).clearRecentSearches(userId);
    }
  }
}
