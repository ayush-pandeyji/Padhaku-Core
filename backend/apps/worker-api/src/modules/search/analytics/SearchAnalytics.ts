import type { ISearchAnalytics } from '../interfaces/ISearchAnalytics';

/**
 * Persists and aggregates query performance metrics.
 * 
 * TODO: Hook metrics recording to D1 tables in Sprint 2.
 */
export class SearchAnalytics {
  public async trackSearch(telemetry: ISearchAnalytics): Promise<void> {
    // TODO: Write latency, result metrics, and query logs to persistence
    console.log(
      `[SearchAnalytics] Latency ${telemetry.latencyMs}ms for query: ${telemetry.query}`,
    );
  }
}
