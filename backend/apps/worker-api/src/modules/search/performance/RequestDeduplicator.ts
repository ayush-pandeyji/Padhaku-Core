// src/modules/search/performance/RequestDeduplicator.ts

/**
 * Simple in‑memory single‑flight deduplication. If a request with the same key is already
 * being processed, subsequent callers will receive the same Promise.
 * Future extensions can replace this with a distributed lock (e.g., using Cloudflare KV mutex).
 */
export class RequestDeduplicator {
  private readonly inFlight: Map<string, Promise<any>> = new Map();

  public async run<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const existing = this.inFlight.get(key);
    if (existing) {
      return existing as Promise<T>;
    }
    const promise = (async () => {
      try {
        return await fn();
      } finally {
        // Ensure we clean up even if fn throws
        this.inFlight.delete(key);
      }
    })();
    this.inFlight.set(key, promise);
    return promise as Promise<T>;
  }
}
