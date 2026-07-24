// src/modules/search/performance/PerformanceMetrics.ts

/**
 * Types representing performance metrics collected per request.
 */
export interface PerformanceMetrics {
  cacheHit: boolean;
  cacheMiss: boolean;
  latencyMs: number;
  repositoryTimeMs?: number;
  rankingTimeMs?: number;
  filteringTimeMs?: number;
  permissionTimeMs?: number;
  serializationTimeMs?: number;
  // Placeholder for future memory usage metric
  memoryUsageBytes?: number;
}
