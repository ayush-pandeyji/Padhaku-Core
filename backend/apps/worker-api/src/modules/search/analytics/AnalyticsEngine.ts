// src/modules/search/analytics/AnalyticsEngine.ts
import type { AnalyticsRepository } from './AnalyticsRepository';
import type { SearchAnalyticsEvent } from './AnalyticsTypes';
import { Logger } from '../../../lib/logger/logger.service';

/**
 * AnalyticsEngine aggregates raw search analytics events and produces
 * higher‑level reports. In Sprint 11 we provide a simple placeholder that
 * could be expanded to compute metrics such as average latency, success rate
 * per provider, and query distribution.
 */
export class AnalyticsEngine {
  constructor(private readonly repository: AnalyticsRepository) {}

  /**
   * Aggregation routine compiling last 24 hours of search statistics.
   */
  public async aggregateAndReport(): Promise<void> {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    try {
      const stats = await this.repository.getStats(oneDayAgo);
      Logger.info('Search Analytics Aggregation (Last 24h)', {
        totalSearches: stats.totalSearches,
        avgLatencyMs: Math.round(stats.avgLatencyMs * 100) / 100,
        topQueriesCount: stats.topQueries.length,
      });
    } catch (err) {
      Logger.error('AnalyticsEngine.aggregateAndReport failed', { error: (err as Error).message });
    }
  }
}
