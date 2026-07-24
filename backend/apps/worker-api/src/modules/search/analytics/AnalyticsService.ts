import type { ISearchAnalytics } from '../interfaces/ISearchAnalytics';
import { SearchAnalytics } from './SearchAnalytics';
import type { AnalyticsRepository } from './AnalyticsRepository';
import type { AnalyticsQueue } from './AnalyticsQueue';


/**
 * Service orchestrating search metrics logging and telemetry persistence.
 */
export class AnalyticsService {
  private readonly tracker: SearchAnalytics;
  private readonly queue?: AnalyticsQueue;
  private readonly asyncEnabled: boolean;
  constructor(repository?: AnalyticsRepository, queue?: AnalyticsQueue, asyncEnabled = false) {
    this.tracker = new SearchAnalytics(repository);
    this.queue = queue;
    this.asyncEnabled = asyncEnabled;
  }

  /**
   * Delegates tracking search telemetry directly to SearchAnalytics.
   */
  public async trackSearch(telemetry: ISearchAnalytics): Promise<void> {
    if (this.asyncEnabled && this.queue) {
      await this.queue.enqueue({
        id: telemetry.id ?? crypto.randomUUID(),
        timestamp: Date.now(),
        eventType: 'SEARCH_COMPLETED',
        userId: telemetry.userId,
        query: telemetry.query,
        latencyMs: telemetry.latencyMs,
        success: true,
      } as any);
    } else {
      await this.tracker.trackSearch(telemetry);
    }
  }

  /**
   * Tracks a search that has initiated.
   */
  public async trackSearchInitiated(
    query: string,
    userId: string,
    entityType?: string,
  ): Promise<void> {
    // Under the hood, emit startup logs or tracking event
    console.log(
      `[AnalyticsService] Search initiated: query="${query}", userId="${userId}", entityType="${entityType || 'all'}"`,
    );
  }

  /**
   * Tracks a completed search, documenting execution time, hits, provider, etc.
   */
  public async trackSearchCompleted(
    query: string,
    userId: string,
    latencyMs: number,
    resultCount: number,
    provider: string,
    entityType?: string,
  ): Promise<void> {
    await this.trackSearch({
      query,
      totalHits: resultCount,
      latencyMs,
      userId,
      timestamp: new Date().toISOString(),
    });

    console.log(
      `[AnalyticsService] Search completed: query="${query}", userId="${userId}", entityType="${entityType || 'all'}", latency=${latencyMs}ms, hits=${resultCount}, provider="${provider}"`,
    );
  }
}
