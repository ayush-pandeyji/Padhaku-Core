/**
 * Tracks search telemetry (latency, CTR, hit count) for performance logs.
 * 
 * TODO: Integrate telemetry reporting with Cloudflare analytics loggers in Sprint 2.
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
