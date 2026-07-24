// src/modules/search/performance/PerformanceMonitor.ts

import type { PerformanceMetrics } from './PerformanceMetrics';
import type { LoggerService } from '../../../../../../lib/logger/logger.service';

/**
 * Collects performance metrics for a single request and emits them via the logger.
 * This implementation is intentionally lightweight – it records start/end timestamps
 * and optional stage timings. Future extensions may push metrics to a Prometheus
 * endpoint or a custom MetricsService.
 */
export class PerformanceMonitor {
  private readonly logger: LoggerService;
  private startTimeMs: number = 0;
  private metrics: PerformanceMetrics = {
    cacheHit: false,
    cacheMiss: false,
    latencyMs: 0,
  };

  constructor(logger: LoggerService) {
    this.logger = logger;
  }

  /** Start timing for the request. */
  public start(): void {
    this.startTimeMs = Date.now();
  }

  /** Record a cache hit. */
  public setCacheHit(hit: boolean): void {
    this.metrics.cacheHit = hit;
    this.metrics.cacheMiss = !hit;
  }

  /** Record arbitrary stage latency (in ms). */
  public recordStage(name: keyof PerformanceMetrics, durationMs: number): void {
    (this.metrics as any)[name] = durationMs;
  }

  /** Finish timing, compute total latency, and emit the metric payload. */
  public finish(): void {
    this.metrics.latencyMs = Date.now() - this.startTimeMs;
    // Emit as a structured JSON log entry – downstream log processors can extract it.
    this.logger.info('PerformanceMonitor metrics', { metrics: this.metrics });
  }
}
