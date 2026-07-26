import type { ICacheProvider } from './ICacheProvider';

/**
 * Cloudflare Edge HTML/Response Cache API Provider placeholder implementation.
 */
export class EdgeCacheProvider implements ICacheProvider {
  public readonly name = 'edge';

  public async get<T>(key: string): Promise<T | null> {
    if (typeof caches === 'undefined') return null;
    const url = `https://cache.local/search/${key}`;
    const response = await caches.default.match(url);
    if (!response) return null;
    try {
      return (await response.json()) as T;
    } catch {
      return null;
    }
  }

  public async set<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
    if (typeof caches === 'undefined') return;
    const url = `https://cache.local/search/${key}`;
    const response = new Response(JSON.stringify(value), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': `public, max-age=${ttlSeconds}`,
      },
    });
    await caches.default.put(url, response);
  }

  public async delete(key: string): Promise<void> {
    if (typeof caches === 'undefined') return;
    const url = `https://cache.local/search/${key}`;
    await caches.default.delete(url);
  }

  public async clear(): Promise<void> {
    // Cloudflare Cache API does not support bulk eviction or listing keys.
  }

  public async healthCheck(): Promise<boolean> {
    return typeof caches !== 'undefined';
  }
}
