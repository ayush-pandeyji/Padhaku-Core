import type { ICacheProvider } from './ICacheProvider';

/**
 * Redis Cache Provider placeholder implementation for external Redis/Upstash clusters.
 */
export class RedisCacheProvider implements ICacheProvider {
  public readonly name = 'redis';

  public async get<T>(_key: string): Promise<T | null> {
    // TODO: Implement Redis GET command via Upstash/HTTP in Sprint 2
    return null;
  }

  public async set<T>(_key: string, _value: T, _ttlSeconds = 300): Promise<void> {
    // TODO: Implement Redis SETEX command in Sprint 2
  }

  public async delete(_key: string): Promise<void> {
    // TODO: Implement Redis DEL command in Sprint 2
  }

  public async clear(): Promise<void> {
    // TODO: Implement Redis FLUSHDB / SCAN delete in Sprint 2
  }

  public async healthCheck(): Promise<boolean> {
    return true;
  }
}
