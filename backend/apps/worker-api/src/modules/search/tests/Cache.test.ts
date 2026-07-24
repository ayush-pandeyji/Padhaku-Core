import { describe, expect, it } from 'vitest';
import { CacheManager } from '../cache/CacheManager';
import { MemoryCacheProvider } from '../cache/MemoryCacheProvider';
import { KVCacheProvider } from '../cache/KVCacheProvider';
import { RedisCacheProvider } from '../cache/RedisCacheProvider';
import { EdgeCacheProvider } from '../cache/EdgeCacheProvider';
import { SearchCacheManager } from '../cache/SearchCacheManager';

describe('Search Cache Architecture Layer', () => {
  it('should instantiate MemoryCacheProvider and perform store/retrieve', async () => {
    const memoryProvider = new MemoryCacheProvider();
    await memoryProvider.set('key1', { data: 'test' }, 60);
    const cached = await memoryProvider.get<{ data: string }>('key1');
    expect(cached).toEqual({ data: 'test' });
  });

  it('should instantiate CacheManager with memory provider type', async () => {
    const cacheManager = new CacheManager('memory');
    await cacheManager.set('key2', 'value2');
    const val = await cacheManager.get<string>('key2');
    expect(val).toBe('value2');
  });

  it('should return null when key does not exist or expires', async () => {
    const cacheManager = new CacheManager('memory');
    const val = await cacheManager.get<string>('non_existent');
    expect(val).toBeNull();
  });

  it('should instantiate KVCacheProvider cleanly', async () => {
    const kvProvider = new KVCacheProvider();
    expect(kvProvider.name).toBe('kv');
    expect(await kvProvider.healthCheck()).toBe(false); // No binding passed
  });

  it('should instantiate RedisCacheProvider cleanly', async () => {
    const redisProvider = new RedisCacheProvider();
    expect(redisProvider.name).toBe('redis');
  });

  it('should instantiate EdgeCacheProvider cleanly', async () => {
    const edgeProvider = new EdgeCacheProvider();
    expect(edgeProvider.name).toBe('edge');
  });

  it('SearchCacheManager should delegate to CacheManager correctly', async () => {
    const memCache = new MemoryCacheProvider();
    const manager = new SearchCacheManager(memCache);
    const dto = { results: [], totalHits: 0, queryTimeMs: 5, page: 1, limit: 10 };
    await manager.set('test-query', dto as never);
    const cached = await manager.get('test-query');
    expect(cached).toEqual(dto);
  });
});
