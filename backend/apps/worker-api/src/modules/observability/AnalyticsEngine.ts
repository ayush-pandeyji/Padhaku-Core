// src/modules/observability/AnalyticsEngine.ts
import { Logger } from '../../lib/logger/logger.service';

export interface AnalyticsEngineDataPoint {
  blobs?: string[];
  doubles?: number[];
  indexes?: string[];
}

export class AnalyticsEngine {
  private readonly logger = Logger;

  constructor(private readonly dataset?: any) {}

  /**
   * Safe wrapper around writeDataPoint to prevent crashes if binding is missing.
   */
  public writeDataPoint(data: AnalyticsEngineDataPoint): void {
    if (this.dataset && typeof this.dataset.writeDataPoint === 'function') {
      try {
        this.dataset.writeDataPoint(data);
      } catch (err) {
        this.logger.error('AnalyticsEngine: writeDataPoint failed', {
          error: (err as Error).message,
        });
      }
    } else {
      this.logger.debug('AnalyticsEngine: [Mock Dataset] Telemetry logged locally', { data });
    }
  }

  /**
   * Tracks HTTP request details.
   */
  public logRequest(
    method: string,
    path: string,
    status: number,
    latencyMs: number,
    traceId: string,
  ): void {
    this.writeDataPoint({
      blobs: ['HTTP_REQUEST', method, path, String(status), traceId],
      doubles: [Number(latencyMs)],
      indexes: [path],
    });
  }

  /**
   * Tracks Queue consumer message details.
   */
  public logQueueMessage(
    queueName: string,
    actionType: string,
    status: 'success' | 'failure' | 'poison',
    latencyMs: number,
  ): void {
    this.writeDataPoint({
      blobs: ['QUEUE_MESSAGE', queueName, actionType, status],
      doubles: [Number(latencyMs)],
      indexes: [queueName],
    });
  }

  /**
   * Tracks enterprise search metrics.
   */
  public logSearchQuery(
    query: string,
    provider: string,
    hitCount: number,
    latencyMs: number,
  ): void {
    this.writeDataPoint({
      blobs: ['SEARCH_QUERY', query, provider],
      doubles: [Number(hitCount), Number(latencyMs)],
      indexes: [provider],
    });
  }

  /**
   * Tracks LLM AI cost and performance metrics.
   */
  public logAiOperation(
    engine: string,
    taskType: string,
    tokenCount: number,
    costEstimate: number,
    status: string,
  ): void {
    this.writeDataPoint({
      blobs: ['AI_OPERATION', engine, taskType, status],
      doubles: [Number(tokenCount), Number(costEstimate)],
      indexes: [engine],
    });
  }
}
