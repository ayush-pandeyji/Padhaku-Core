// src/modules/observability/MetricsCollector.ts

export interface TelemetryMetrics {
  requestCount: number;
  totalLatencyMs: number;
  aiRequestsCount: number;
  aiTokensCount: number;
  aiCostsSumUSD: number;
  kvReadsCount: number;
  kvHitsCount: number;
  d1QueriesCount: number;
  errorsCount: number;
}

/**
 * MetricsCollector aggregates edge execution and cost metrics,
 * feeding observability interfaces and billing systems.
 */
export class MetricsCollector {
  private static metrics: TelemetryMetrics = {
    requestCount: 0,
    totalLatencyMs: 0,
    aiRequestsCount: 0,
    aiTokensCount: 0,
    aiCostsSumUSD: 0,
    kvReadsCount: 0,
    kvHitsCount: 0,
    d1QueriesCount: 0,
    errorsCount: 0,
  };

  /**
   * Log an API request execution event.
   */
  public static logRequest(latencyMs: number, hasError: boolean = false) {
    this.metrics.requestCount++;
    this.metrics.totalLatencyMs += latencyMs;
    if (hasError) this.metrics.errorsCount++;
  }

  /**
   * Log an AI model execution event.
   */
  public static logAIRequest(tokens: number, estimatedCostUSD: number) {
    this.metrics.aiRequestsCount++;
    this.metrics.aiTokensCount += tokens;
    this.metrics.aiCostsSumUSD += estimatedCostUSD;
  }

  /**
   * Log KV storage event.
   */
  public static logKVAccess(isHit: boolean) {
    this.metrics.kvReadsCount++;
    if (isHit) this.metrics.kvHitsCount++;
  }

  /**
   * Log database queries event.
   */
  public static logD1Query() {
    this.metrics.d1QueriesCount++;
  }

  /**
   * Retrieve active telemetry reports.
   */
  public static getMetrics(): TelemetryMetrics & { avgLatencyMs: number; cacheHitRate: number } {
    const avgLatencyMs =
      this.metrics.requestCount > 0
        ? Math.round(this.metrics.totalLatencyMs / this.metrics.requestCount)
        : 0;
    const cacheHitRate =
      this.metrics.kvReadsCount > 0
        ? Number((this.metrics.kvHitsCount / this.metrics.kvReadsCount).toFixed(2))
        : 0;

    return {
      ...this.metrics,
      avgLatencyMs,
      cacheHitRate,
    };
  }

  /**
   * Reset metrics (used primarily in tests).
   */
  public static reset() {
    this.metrics = {
      requestCount: 0,
      totalLatencyMs: 0,
      aiRequestsCount: 0,
      aiTokensCount: 0,
      aiCostsSumUSD: 0,
      kvReadsCount: 0,
      kvHitsCount: 0,
      d1QueriesCount: 0,
      errorsCount: 0,
    };
  }
}
