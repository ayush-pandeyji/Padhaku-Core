import type { ICacheProvider } from './ICacheProvider';

/**
 * Cloudflare Edge HTML/Response Cache API Provider placeholder implementation.
 */
export class EdgeCacheProvider implements ICacheProvider {
  public readonly name = 'edge';

  public async get<T>(_key: string): Promise<T | null> {
    // TODO: Implement caches.default.match in Sprint 2
    return null;
  }

  public async set<T>(_key: string, _value: T, _ttlSeconds = 300): Promise<void> {
    // TODO: Implement caches.default.put in Sprint 2
  }

  public async delete(_key: string): Promise<void> {
    // TODO: Implement caches.default.delete in Sprint 2
  }

  public async clear(): Promise<void> {
    // TODO: Implement Edge Cache purging in Sprint 2
  }

  public async healthCheck(): Promise<boolean> {
    return typeof caches !== 'undefined';
  }
}
