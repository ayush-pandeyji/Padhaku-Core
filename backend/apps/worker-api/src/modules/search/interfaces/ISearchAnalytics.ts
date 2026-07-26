/**
 * Tracks search telemetry (latency, CTR, hit count) for performance logs.
 */
export interface ISearchAnalytics {
  id?: string;
  query: string;
  totalHits: number;
  clickThroughRate?: number;
  latencyMs: number;
  userId?: string;
  timestamp: string;
}
