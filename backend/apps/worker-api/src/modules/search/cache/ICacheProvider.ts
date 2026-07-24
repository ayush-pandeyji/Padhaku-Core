/**
 * Cache Provider Interface abstraction.
 * Decouples caching logic from specific storage mechanisms (Cloudflare KV, Redis, In-Memory, Edge).
 */
export interface ICacheProvider {
  name: string;
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  healthCheck(): Promise<boolean>;
}
