// src/modules/search/performance/CachePolicy.ts

/**
 * Simple cache policy definition used by CacheManager.
 */
export interface CachePolicy {
  /** Time‑to‑live in seconds */
  ttl: number;
  /** Optional maximum size (entries) – not enforced yet */
  maxSize?: number;
  /** Stale‑while‑revalidate in seconds – placeholder for edge cache */
  staleWhileRevalidate?: number;
}

/**
 * Registry of cache policies per namespace.
 * Consumers can request a policy by name; if not found the default is used.
 */
export class CachePolicyRegistry {
  private static policies: Record<string, CachePolicy> = {};

  public static register(name: string, policy: CachePolicy): void {
    CachePolicyRegistry.policies[name] = policy;
  }

  public static get(name: string): CachePolicy {
    return (
      CachePolicyRegistry.policies[name] ?? {
        ttl: 300,
        staleWhileRevalidate: 30,
      }
    );
  }
}
