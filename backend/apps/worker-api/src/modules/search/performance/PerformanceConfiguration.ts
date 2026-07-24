// src/modules/search/performance/PerformanceConfiguration.ts

/**
 * Typed configuration for performance & cache features.
 * Values are read from the environment via ConfigurationService.
 */
export interface PerformanceConfiguration {
  ENABLE_CACHE: boolean;
  ENABLE_EDGE_CACHE: boolean;
  ENABLE_REQUEST_DEDUPLICATION: boolean;
  ENABLE_KV_CACHE: boolean;
  CACHE_DEFAULT_TTL: number; // seconds
  CACHE_MAX_SIZE?: number;
  CACHE_NAMESPACE: string;
}
