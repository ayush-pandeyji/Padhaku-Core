// src/modules/queue/QueueConsumer.ts
import { Logger } from '../../lib/logger/logger.service';
import type { Env } from '../../types/env.types';
import { AnalyticsEngine } from '../observability/AnalyticsEngine';

export class QueueConsumer {
  private static readonly logger = Logger;
  private static readonly MAX_ATTEMPTS = 3;

  /**
   * Routes the incoming Cloudflare Queue batch to the appropriate handler with enterprise reliability features.
   */
  // biome-ignore lint/suspicious/noExplicitAny: dynamic queue message payload
  public static async consume(
    batch: MessageBatch<any>,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    const startTime = Date.now();
    const analytics = new AnalyticsEngine(env.ANALYTICS_SYSTEM);

    this.logger.info('QueueConsumer: Processing message batch', {
      queue: batch.queue,
      batchSize: batch.messages.length,
    });

    for (const msg of batch.messages) {
      const msgStartTime = Date.now();
      const messageId = msg.id || `msg-${crypto.randomUUID()}`;

      // 1. Poison Message Detection (Attempts tracking)
      if (msg.attempts > this.MAX_ATTEMPTS) {
        this.logger.error('QueueConsumer: Poison message detected! Exceeded maximum attempts.', {
          queue: batch.queue,
          messageId,
          attempts: msg.attempts,
          body: msg.body,
        });
        analytics.logQueueMessage(batch.queue, 'unknown', 'poison', Date.now() - msgStartTime);
        
        // Explicitly acknowledge poison message to stop the retry loop (and prevent backing up the queue)
        if (typeof msg.ack === 'function') {
          msg.ack();
        }
        continue;
      }

      // 2. Idempotency Check (Duplicate prevention using KV)
      const idempotencyKey = `idempotency:queue:${messageId}`;
      try {
        if (env.KV) {
          const isProcessed = await env.KV.get(idempotencyKey);
          if (isProcessed) {
            this.logger.warn('QueueConsumer: Duplicate message detected (idempotency filter). Acknowledging.', {
              queue: batch.queue,
              messageId,
            });
            if (typeof msg.ack === 'function') {
              msg.ack();
            }
            continue;
          }
        }
      } catch (kvErr) {
        this.logger.warn('QueueConsumer: Idempotency check skipped due to KV error', { error: (kvErr as Error).message });
      }

      // 3. Process the task
      try {
        const actionType = msg.body?.actionType || 'unknown';
        await this.processMessage(batch.queue, msg.body, env, ctx);
        
        // Set idempotency key upon successful completion
        if (env.KV) {
          await env.KV.put(idempotencyKey, 'true', { expirationTtl: 86400 }); // cache for 24 hours
        }

        // Acknowledge the message
        if (typeof msg.ack === 'function') {
          msg.ack();
        }

        const latencyMs = Date.now() - msgStartTime;
        analytics.logQueueMessage(batch.queue, actionType, 'success', latencyMs);
      } catch (err) {
        const latencyMs = Date.now() - msgStartTime;
        const actionType = msg.body?.actionType || 'unknown';
        analytics.logQueueMessage(batch.queue, actionType, 'failure', latencyMs);

        this.logger.error('QueueConsumer: Failed to process message', {
          queue: batch.queue,
          messageId,
          attempts: msg.attempts,
          error: (err as Error).message,
        });

        // Trigger exponential backoff retry if supported by Cloudflare runtime
        if (typeof msg.retry === 'function') {
          msg.retry();
        } else {
          throw err;
        }
      }
    }
  }

  /**
   * Processes a single message based on the source queue.
   */
  private static async processMessage(
    queueName: string,
    body: any,
    env: Env,
    ctx: any
  ): Promise<void> {
    const baseQueueName = queueName
      .replace(/-dev$/, '')
      .replace(/-staging$/, '')
      .replace(/-production$/, '')
      .replace(/-prod$/, '');

    switch (baseQueueName) {
      case 'padhaku-ai-generation':
        await this.handleAiGeneration(body, env, ctx);
        break;
      case 'padhaku-cms-publishing':
        await this.handleCmsPublishing(body, env, ctx);
        break;
      case 'padhaku-pdf-processing':
        await this.handlePdfProcessing(body, env, ctx);
        break;
      case 'padhaku-search-indexing':
        await this.handleSearchIndexing(body, env, ctx);
        break;
      case 'padhaku-notifications':
        await this.handleNotifications(body, env, ctx);
        break;
      case 'padhaku-analytics':
        await this.handleAnalytics(body, env, ctx);
        break;
      default:
        this.logger.warn('QueueConsumer: Unknown queue message source', { queue: queueName });
    }
  }

  private static async handleAiGeneration(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [AI Generation] Processing task', { body });
  }

  private static async handleCmsPublishing(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [CMS Publishing] Processing task', { body });
  }

  private static async handlePdfProcessing(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [PDF Processing] Processing task', { body });
  }

  private static async handleSearchIndexing(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [Search Indexing] Processing task', { body });
  }

  private static async handleNotifications(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [Notifications] Processing task', { body });
  }

  private static async handleAnalytics(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [Analytics] Processing task', { body });
  }
}
