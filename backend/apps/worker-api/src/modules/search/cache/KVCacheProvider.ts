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
    if (!this.kv) return;
    let cursor: string | undefined;
    do {
      const list = await this.kv.list({ cursor });
      for (const key of list.keys) {
        await this.kv.delete(key.name);
      }
      cursor = list.list_complete ? undefined : list.cursor;
    } while (cursor);
  }

  public async healthCheck(): Promise<boolean> {
    return this.kv !== undefined;
  }
}
