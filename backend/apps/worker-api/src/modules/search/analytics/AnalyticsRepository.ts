// src/modules/search/analytics/AnalyticsRepository.ts
import { Logger } from '../../../lib/logger/logger.service';

/**
 * Simple repository for persisting search analytics events to Cloudflare D1.
 * It expects a bound D1Database instance; if none is provided, operations are no‑ops
 * with a warning logged. This mirrors the existing pattern used in SearchRepository.
 */
export class AnalyticsRepository {
  constructor(private readonly db?: D1Database) {}

  /** Insert a raw event record. */
  public async insertEvent(event: {
    id: string;
    timestamp: number;
    eventType: string;
    userId?: string;
    query?: string;
    entityType?: string;
    provider?: string;
    filters?: Record<string, unknown>;
    latencyMs?: number;
    success?: boolean;
    errorCode?: string;
    errorMessage?: string;
  }): Promise<void> {
    if (!this.db) {
      Logger.warn('AnalyticsRepository.insertEvent skipped: DB binding missing');
      return;
    }
    try {
      const platformId = (event.filters?.platformId as string) || 'padhaku-portal';
      const resultCount = (event.filters?.resultCount as number) || 0;
      const createdAt = new Date(event.timestamp).toISOString();

      await this.db
        .prepare(
          `INSERT INTO search_query_logs (
            id, query, user_id, platform_id, search_time,
            execution_time_ms, result_count, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          event.id,
          event.query || '',
          event.userId || 'anonymous',
          platformId,
          event.timestamp,
          event.latencyMs ?? 0,
          resultCount,
          createdAt,
        )
        .run();
    } catch (err) {
      Logger.error('AnalyticsRepository.insertEvent failed', { error: (err as Error).message });
      throw err;
    }
  }

  /** Fetch search statistics aggregated over a time window. */
  public async getStats(sinceTimestamp: number): Promise<{
    totalSearches: number;
    avgLatencyMs: number;
    topQueries: Array<{ query: string; count: number }>;
  }> {
    if (!this.db) {
      return { totalSearches: 0, avgLatencyMs: 0, topQueries: [] };
    }

    try {
      const summary = await this.db
        .prepare(
          `SELECT 
            COUNT(*) as total_searches,
            AVG(execution_time_ms) as avg_latency
           FROM search_query_logs 
           WHERE search_time >= ?`,
        )
        .bind(sinceTimestamp)
        .first<{ total_searches: number; avg_latency: number | null }>();

      const topQueriesResult = await this.db
        .prepare(
          `SELECT query, COUNT(*) as count 
           FROM search_query_logs 
           WHERE search_time >= ?
           GROUP BY query 
           ORDER BY count DESC 
           LIMIT 5`,
        )
        .bind(sinceTimestamp)
        .all<{ query: string; count: number }>();

      return {
        totalSearches: summary?.total_searches || 0,
        avgLatencyMs: summary?.avg_latency || 0,
        topQueries: topQueriesResult.results || [],
      };
    } catch (err) {
      Logger.error('AnalyticsRepository.getStats failed', { error: (err as Error).message });
      throw err;
    }
  }
}
