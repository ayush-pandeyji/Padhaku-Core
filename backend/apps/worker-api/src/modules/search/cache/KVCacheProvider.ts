import type { ICacheProvider } from './ICacheProvider';

/**
 * Cloudflare KV Cache Provider implementation.
 */
export class KVCacheProvider implements ICacheProvider {
  public readonly name = 'kv';

  constructor(private kv?: KVNamespace) {}

  public async get<T>(key: string): Promise<T | null> {
    if (!this.kv) return null;
    const value = await this.kv.get(key, 'json');
    return value as T | null;
  }

  public async set<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
    if (!this.kv) return;
    await this.kv.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
  }

  public async delete(key: string): Promise<void> {
    if (!this.kv) return;
    await this.kv.delete(key);
  }

  public async clear(): Promise<void> {
    // TODO: Implement bulk KV prefix eviction in Sprint 2
  }

  public async healthCheck(): Promise<boolean> {
    return this.kv !== undefined;
  }
}
