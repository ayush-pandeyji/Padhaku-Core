import type { ICacheProvider } from './ICacheProvider';

/**
 * Redis Cache Provider placeholder implementation for external Redis/Upstash clusters.
 */
export class RedisCacheProvider implements ICacheProvider {
  public readonly name = 'redis';

  constructor(
    private readonly url?: string,
    private readonly token?: string,
  ) {}

  private async executeCommand(command: unknown[]): Promise<unknown> {
    if (!this.url || !this.token) {
      return null;
    }

    try {
      const response = await fetch(this.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(command),
      });

      if (!response.ok) {
        throw new Error(`Upstash Redis HTTP error: ${response.status} ${response.statusText}`);
      }

      const data = (await response.json()) as { result?: unknown; error?: string };
      if (data.error) {
        throw new Error(`Upstash Redis error: ${data.error}`);
      }

      return data.result;
    } catch (err) {
      const error = err as Error;
      console.error(`[RedisCacheProvider Error] ${error.message}`);
      return null;
    }
  }

  public async get<T>(key: string): Promise<T | null> {
    const result = await this.executeCommand(['GET', key]);
    if (!result || typeof result !== 'string') return null;
    try {
      return JSON.parse(result) as T;
    } catch {
      return result as unknown as T;
    }
  }

  public async set<T>(key: string, value: T, ttlSeconds = 300): Promise<void> {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    await this.executeCommand(['SET', key, stringValue, 'EX', ttlSeconds]);
  }

  public async delete(key: string): Promise<void> {
    await this.executeCommand(['DEL', key]);
  }

  public async clear(): Promise<void> {
    await this.executeCommand(['FLUSHDB']);
  }

  public async healthCheck(): Promise<boolean> {
    if (!this.url || !this.token) return false;
    const pingResult = await this.executeCommand(['PING']);
    return pingResult === 'PONG';
  }
}
