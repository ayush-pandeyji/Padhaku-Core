import type { Env } from '../types/env.types';

export interface HealthCheckResult {
  status: 'ok' | 'ready' | 'not_ready';
  version: string;
  timestamp: string;
  checks?: Record<string, 'ok' | 'error'>;
  errors?: Array<{
    dependency: string;
    message: string;
    duration_ms: number;
  }>;
}

export class HealthService {
  private readonly version = '1.0.0';

  /**
   * Executes the liveness check. Checks if the worker process is online.
   */
  public getLiveness(): HealthCheckResult {
    return {
      status: 'ok',
      version: this.version,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Executes the readiness check. Checks connections to D1, R2, KV, and Gemini API cache.
   */
  public async getReadiness(env: Env): Promise<HealthCheckResult> {
    const timestamp = new Date().toISOString();
    const checks: Record<string, 'ok' | 'error'> = {
      d1_database: 'ok',
      r2_storage: 'ok',
      kv_namespace: 'ok',
      gemini_api: 'ok',
    };

    const errors: NonNullable<HealthCheckResult['errors']> = [];

    // Helper to run a check with a strict timeout
    const checkWithTimeout = async (
      name: string,
      checkFn: () => Promise<void>,
      timeoutMs: number,
    ): Promise<void> => {
      const start = performance.now();
      try {
        await Promise.race([
          checkFn(),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs),
          ),
        ]);
      } catch (err) {
        const error = err as Error;
        checks[name] = 'error';
        errors.push({
          dependency: name,
          message: error.message || 'Unknown error',
          duration_ms: Math.round(performance.now() - start),
        });
      }
    };

    // 1. D1 Database Check (SELECT 1) - 1500ms limit
    // Edge cold-starts can have higher latency to the database.
    await checkWithTimeout(
      'd1_database',
      async () => {
        if (!env.DB) throw new Error('D1 database binding is undefined');
        await env.DB.prepare('SELECT 1').first();
      },
      1500,
    );

    // 2. R2 Storage Check (list first item) - 2000ms limit
    // R2 has higher cold-start latency than D1/KV, especially on first access.
    // 300ms was too aggressive; 2000ms matches R2's typical p99 cold-start.
    await checkWithTimeout(
      'r2_storage',
      async () => {
        if (!env.BUCKET) throw new Error('R2 bucket binding is undefined');
        await env.BUCKET.list({ limit: 1 });
      },
      2000,
    );

    // 3. KV Cache Check (read a test key or simply verify existence) - 1000ms limit
    // KV cold-start latency varies by edge node; 200ms was too tight for some regions.
    await checkWithTimeout(
      'kv_namespace',
      async () => {
        if (!env.KV) throw new Error('KV namespace binding is undefined');
        await env.KV.get('health:probe');
      },
      1000,
    );

    // 4. Gemini API Check (Read cached status from KV to prevent rate limits) - 500ms limit
    // The check only reads from KV (no Gemini API call); 500ms is sufficient.
    await checkWithTimeout(
      'gemini_api',
      async () => {
        if (!env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not defined');
        if (!env.KV) throw new Error('KV namespace binding is required for Gemini cache check');

        const cached = await env.KV.get('health:gemini_api:status');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.status !== 'ok') {
            throw new Error(parsed.message || 'Gemini API status is degraded');
          }
        }
        // If no cache is present, verify key configuration is okay
      },
      500,
    );

    const hasErrors = errors.length > 0;

    return {
      status: hasErrors ? 'not_ready' : 'ready',
      version: this.version,
      timestamp,
      checks,
      ...(hasErrors ? { errors } : {}),
    };
  }

  /**
   * Retrieves the system version details.
   */
  public getVersion(env: Env) {
    return {
      version: this.version,
      apiVersion: env.API_VERSION || 'v1',
      environment: env.ENVIRONMENT || 'development',
      timestamp: new Date().toISOString(),
    };
  }
}
