// src/modules/search/performance/CacheConfiguration.ts

import type { PerformanceConfiguration } from './PerformanceConfiguration';
import { ConfigurationService } from '../../config/ConfigurationService';

/**
 * Loads cache‑related configuration values from the environment via ConfigurationService.
 * Provides defaults where appropriate; all values are strongly typed.
 */
export class CacheConfiguration {
  public readonly config: PerformanceConfiguration;

  constructor(private readonly configService: ConfigurationService) {
    this.config = {
      ENABLE_CACHE: this.parseBool(this.configService.get('ENABLE_CACHE')),
      ENABLE_EDGE_CACHE: this.parseBool(this.configService.get('ENABLE_EDGE_CACHE')),
      ENABLE_REQUEST_DEDUPLICATION: this.parseBool(this.configService.get('ENABLE_REQUEST_DEDUPLICATION')),
      ENABLE_KV_CACHE: this.parseBool(this.configService.get('ENABLE_KV_CACHE')),
      CACHE_DEFAULT_TTL: this.parseInt(this.configService.get('CACHE_DEFAULT_TTL'), 300),
      CACHE_MAX_SIZE: this.parseInt(this.configService.get('CACHE_MAX_SIZE'), undefined),
      CACHE_NAMESPACE: this.configService.get('CACHE_NAMESPACE') || 'search',
    } as PerformanceConfiguration;
  }

  private parseBool(value: string | undefined): boolean {
    return value?.toLowerCase() === 'true';
  }

  private parseInt(value: string | undefined, fallback?: number): number {
    const parsed = value ? parseInt(value, 10) : NaN;
    return isNaN(parsed) ? (fallback ?? 0) : parsed;
  }
}
