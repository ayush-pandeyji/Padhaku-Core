// src/modules/search/analytics/AnalyticsTypes.ts

/** Shared type definitions for the analytics engine */
export interface SearchAnalyticsEvent {
  id: string;
  timestamp: number; // epoch ms
  eventType: AnalyticsEventType;
  userId?: string;
  role?: string;
  query?: string;
  entityType?: string;
  provider?: string;
  filters?: Record<string, unknown>;
  pagination?: { limit?: number; offset?: number };
  latencyMs?: number;
  success?: boolean;
  errorCode?: string;
  errorMessage?: string;
}

export type AnalyticsEventType =
  | 'SEARCH_STARTED'
  | 'SEARCH_COMPLETED'
  | 'SEARCH_FAILED';

export interface AggregatedMetrics {
  totalSearches: number;
  successfulSearches: number;
  failedSearches: number;
  zeroResultSearches: number;
  averageLatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  providerHealth: Record<string, boolean>;
  searchVolume: number;
  uniqueUsers: number;
  uniqueQueries: number;
}

export interface AnalyticsReport {
  windowStart: string; // ISO string
  windowEnd: string;   // ISO string
  metrics: AggregatedMetrics;
}
