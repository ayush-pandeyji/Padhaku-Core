// src/modules/search/performance/CacheKeyBuilder.ts

/**
 * Utility to generate deterministic cache keys for search requests.
 * The key includes user identifier, normalized query, filter JSON, pagination and a version token.
 */
export class CacheKeyBuilder {
  /**
   * Build a cache key string.
   * @param userId - Unique identifier for the requester.
   * @param normalizedQuery - Normalized search term.
   * @param filters - Object representing applied filters.
   * @param limit - Pagination limit.
   * @param offset - Pagination offset.
   * @param version - Optional version string for cache busting (e.g., config version).
   */
  public static build(
    userId: string,
    normalizedQuery: string,
    filters: unknown,
    limit: number = 10,
    offset: number = 0,
    version?: string,
  ): string {
    const filterHash = JSON.stringify(filters);
    const parts = [
      'search',
      userId,
      normalizedQuery,
      encodeURIComponent(filterHash),
      limit,
      offset,
    ];
    if (version) {
      parts.push(version);
    }
    return parts.join(':');
  }
}
