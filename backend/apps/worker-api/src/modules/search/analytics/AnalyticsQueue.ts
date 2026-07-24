// src/modules/search/analytics/AnalyticsQueue.ts
import { Logger } from '../../../lib/logger/logger.service';
import type { SearchAnalyticsEvent } from './AnalyticsTypes';

/**
 * Thin wrapper around a Cloudflare Queue that enqueues analytics events.
 * The queue binding name is expected to be `SEARCH_ANALYTICS_QUEUE` in the worker env.
 */
export class AnalyticsQueue {
  constructor(private readonly queue: Queue<string>) {}

  /**
   * Enqueue a SearchAnalyticsEvent for asynchronous processing.
   */
  public async enqueue(event: SearchAnalyticsEvent): Promise<void> {
    try {
      await this.queue.send(JSON.stringify(event));
    } catch (err) {
      Logger.error('AnalyticsQueue.enqueue failed', { error: (err as Error).message });
      // Re‑throw so callers can decide to fallback to sync if desired.
      throw err;
    }
  }
}
