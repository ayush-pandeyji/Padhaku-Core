// src/modules/search/performance/CacheConfiguration.ts

import type { PerformanceConfiguration } from './PerformanceConfiguration';
import type { ConfigurationService } from '../config/ConfigurationService';

/**
 * Loads cache‑related configuration values from the environment via ConfigurationService.
 * Provides defaults where appropriate; all values are strongly typed.
 */
export class CacheConfiguration {
  public readonly config: PerformanceConfiguration;

  constructor(private readonly configService: ConfigurationService) {
    this.config = {
      ENABLE_CACHE: this.parseBool(this.configService.get('ENABLE_CACHE') as string | undefined),
      ENABLE_EDGE_CACHE: this.parseBool(
        this.configService.get('ENABLE_EDGE_CACHE') as string | undefined,
      ),
      ENABLE_REQUEST_DEDUPLICATION: this.parseBool(
        this.configService.get('ENABLE_REQUEST_DEDUPLICATION') as string | undefined,
      ),
      ENABLE_KV_CACHE: this.parseBool(
        this.configService.get('ENABLE_KV_CACHE') as string | undefined,
      ),
      CACHE_DEFAULT_TTL: this.parseInt(
        this.configService.get('CACHE_DEFAULT_TTL') as string | undefined,
        300,
      ),
      CACHE_MAX_SIZE: this.parseInt(
        this.configService.get('CACHE_MAX_SIZE') as string | undefined,
        undefined,
      ),
      CACHE_NAMESPACE: (this.configService.get('CACHE_NAMESPACE') as string) || 'search',
    } as PerformanceConfiguration;
  }

  private parseBool(value: string | undefined): boolean {
    return value?.toLowerCase() === 'true';
  }

  private parseInt(value: string | undefined, fallback?: number): number {
    const parsed = value ? Number.parseInt(value, 10) : Number.NaN;
    return isNaN(parsed) ? fallback ?? 0 : parsed;
  }
}
