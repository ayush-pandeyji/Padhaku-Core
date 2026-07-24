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
      await this.db
        .prepare(
          `INSERT INTO search_analytics_events (
            id, timestamp, event_type, user_id, query,
            entity_type, provider, filters, latency_ms, success,
            error_code, error_message
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          event.id,
          event.timestamp,
          event.eventType,
          event.userId || null,
          event.query || null,
          event.entityType || null,
          event.provider || null,
          JSON.stringify(event.filters || {}),
          event.latencyMs ?? null,
          event.success ?? null,
          event.errorCode || null,
          event.errorMessage || null,
        )
        .run();
    } catch (err) {
      Logger.error('AnalyticsRepository.insertEvent failed', { error: (err as Error).message });
      throw err;
    }
  }
}
