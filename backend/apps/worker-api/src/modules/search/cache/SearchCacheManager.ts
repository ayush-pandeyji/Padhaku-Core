import type { SearchResponseDTO } from '../dto/SearchResponseDTO';
import { CacheManager } from './CacheManager';
import type { ICacheProvider } from './ICacheProvider';

/**
 * Handles caching of query result pages using the enterprise CacheManager abstraction layer.
 */
export class SearchCacheManager {
  private cache: ICacheProvider;

  constructor(cacheProvider?: ICacheProvider | string, kvBinding?: KVNamespace) {
    if (typeof cacheProvider === 'object' && cacheProvider !== null) {
      this.cache = cacheProvider;
    } else {
      this.cache = new CacheManager(cacheProvider || 'kv', kvBinding);
    }
  }

  public async get(queryKey: string): Promise<SearchResponseDTO | null> {
    return this.cache.get<SearchResponseDTO>(`search:query:${queryKey}`);
  }

  public async set(
    queryKey: string,
    response: SearchResponseDTO,
    ttlSeconds = 300,
  ): Promise<void> {
    await this.cache.set(`search:query:${queryKey}`, response, ttlSeconds);
  }
}
