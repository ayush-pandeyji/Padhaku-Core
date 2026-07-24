import type { ISearchAnalytics } from '../interfaces/ISearchAnalytics';
import { AnalyticsRepository } from './AnalyticsRepository';
import type { SearchAnalyticsEvent, AnalyticsEventType } from './AnalyticsTypes';

/**
 * Persists and aggregates query performance metrics.
 * 
 * TODO: Hook metrics recording to D1 tables in Sprint 2.
 */
export class SearchAnalytics {
  private readonly repository: AnalyticsRepository;

  constructor(repository?: AnalyticsRepository) {
    this.repository = repository ?? new AnalyticsRepository();
  }

  public async trackSearch(telemetry: ISearchAnalytics): Promise<void> {
    // Build event payload
    const event: SearchAnalyticsEvent = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      eventType: 'SEARCH_COMPLETED' as AnalyticsEventType,
      userId: telemetry.userId,
      query: telemetry.query,
      latencyMs: telemetry.latencyMs,
      success: true,
    };
    try {
      await this.repository.insertEvent(event);
    } catch (err) {
      // Fallback logging
      console.error('Failed to persist analytics event', (err as Error).message);
    }

  }
}
