import type { ICacheProvider } from './ICacheProvider';

interface MemoryCacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * In-Memory Cache Provider placeholder implementation (useful for local development and unit tests).
 */
export class MemoryCacheProvider implements ICacheProvider {
  public readonly name = 'memory';
  private cache = new Map<string, MemoryCacheEntry<unknown>>();

  public async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value as T;
  }

  public async set<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  public async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }

  public async clear(): Promise<void> {
    this.cache.clear();
  }

  public async healthCheck(): Promise<boolean> {
    return true;
  }
}
