import type { ICacheProvider } from './ICacheProvider';
import { KVCacheProvider } from './KVCacheProvider';
import { RedisCacheProvider } from './RedisCacheProvider';
import { MemoryCacheProvider } from './MemoryCacheProvider';
import { EdgeCacheProvider } from './EdgeCacheProvider';
import type { SearchCacheProviderType } from '../types/SearchTypes';

/**
 * Enterprise Search Cache Manager.
 * Orchestrates cache operations through provider abstraction (`ICacheProvider`), ensuring zero direct Cloudflare KV coupling.
 */
export class CacheManager implements ICacheProvider {
  public readonly name: string;
  private provider: ICacheProvider;

  constructor(
    providerType: SearchCacheProviderType | string = 'kv',
    kvBinding?: KVNamespace,
    env?:
      | {
          REDIS_URL?: string;
          UPSTASH_REDIS_REST_URL?: string;
          REDIS_TOKEN?: string;
          UPSTASH_REDIS_REST_TOKEN?: string;
        }
      | any,
  ) {
    this.name = providerType;
    switch (providerType.toLowerCase()) {
      case 'redis':
        this.provider = new RedisCacheProvider(
          env?.REDIS_URL || env?.UPSTASH_REDIS_REST_URL,
          env?.REDIS_TOKEN || env?.UPSTASH_REDIS_REST_TOKEN,
        );
        break;
      case 'memory':
        this.provider = new MemoryCacheProvider();
        break;
      case 'edge':
        this.provider = new EdgeCacheProvider();
        break;
      default:
        this.provider = new KVCacheProvider(kvBinding);
        break;
    }
  }

  public async get<T>(key: string): Promise<T | null> {
    return this.provider.get<T>(key);
  }

  public async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    return this.provider.set<T>(key, value, ttlSeconds);
  }

  public async delete(key: string): Promise<void> {
    return this.provider.delete(key);
  }

  public async clear(): Promise<void> {
    return this.provider.clear();
  }

  public async healthCheck(): Promise<boolean> {
    return this.provider.healthCheck();
  }
}
