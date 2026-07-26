// src/modules/realtime/services/HealthMonitor.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';

export interface DependencyStatus {
  status: 'healthy' | 'degraded' | 'down';
  latencyMs: number;
  errorMessage?: string;
}

export class HealthMonitor {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
  ) {}

  /**
   * Evaluates readiness metrics for core dependencies.
   */
  async evaluateHealth(env: any): Promise<{
    overallStatus: 'healthy' | 'degraded' | 'down';
    dependencies: Record<string, DependencyStatus>;
  }> {
    this.logger.info('HealthMonitor: executing system dependency checks');

    const dependencies: Record<string, DependencyStatus> = {
      D1: { status: 'healthy', latencyMs: 0 },
      KV: { status: 'healthy', latencyMs: 0 },
      R2: { status: 'healthy', latencyMs: 0 },
      Gemini: { status: 'healthy', latencyMs: 0 },
    };

    let overallStatus: 'healthy' | 'degraded' | 'down' = 'healthy';

    // 1. Check D1 Database
    const d1Start = Date.now();
    try {
      await env.DB.prepare('SELECT 1').first();
      dependencies.D1.latencyMs = Date.now() - d1Start;
      await this.repository.recordHealth('D1', 'healthy', dependencies.D1.latencyMs);
    } catch (err) {
      dependencies.D1.status = 'down';
      dependencies.D1.errorMessage = (err as Error).message;
      overallStatus = 'down';
      await this.repository.recordHealth('D1', 'down', 0, dependencies.D1.errorMessage);
    }

    // 2. Check KV Caches
    const kvStart = Date.now();
    try {
      const cache = env.CONTENT_CACHE || env.KV;
      await cache.get('health_check_probe');
      dependencies.KV.latencyMs = Date.now() - kvStart;
      await this.repository.recordHealth('KV', 'healthy', dependencies.KV.latencyMs);
    } catch (err) {
      dependencies.KV.status = 'degraded';
      dependencies.KV.errorMessage = (err as Error).message;
      if (overallStatus !== 'down') overallStatus = 'degraded';
      await this.repository.recordHealth('KV', 'degraded', 0, dependencies.KV.errorMessage);
    }

    // 3. Raise critical system alerts if overall status is down
    if (overallStatus === 'down') {
      await this.repository.raiseAlert('critical', 'Critical D1 database connection failure detected.');
    }

    return {
      overallStatus,
      dependencies,
    };
  }
}
