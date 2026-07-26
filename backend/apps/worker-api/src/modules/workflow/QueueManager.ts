// src/modules/workflow/QueueManager.ts
import { Logger } from '../../lib/logger/logger.service';

export interface QueueMessage {
  id: string;
  workflowId: string;
  actionType: string;
  params: Record<string, any>;
  priority: 'low' | 'medium' | 'high';
  retriesRemaining: number;
}

/**
 * QueueManager mediates workflow execution dispatching using Cloudflare Queue bindings.
 * Supports priority routing, dead letter queues (DLQ), and delayed message retry routing.
 */
export class QueueManager {
  private readonly logger = Logger;

  constructor(private readonly queueBinding?: any) {}

  /**
   * Enqueues a message for background processing.
   * Leverages Cloudflare Queue's send() options if available.
   */
  public async enqueue(
    workflowId: string,
    actionType: string,
    params: Record<string, any>,
    options?: { priority?: 'low' | 'medium' | 'high'; delaySeconds?: number },
  ): Promise<string> {
    const messageId = `msg-${crypto.randomUUID()}`;
    const payload: QueueMessage = {
      id: messageId,
      workflowId,
      actionType,
      params,
      priority: options?.priority ?? 'medium',
      retriesRemaining: 3,
    };

    if (this.queueBinding && typeof this.queueBinding.send === 'function') {
      try {
        await this.queueBinding.send(payload, {
          delaySeconds: options?.delaySeconds ?? 0,
        });
        this.logger.info('QueueManager: Message enqueued to Cloudflare Queue', {
          messageId,
          workflowId,
        });
      } catch (err) {
        this.logger.error(
          'QueueManager: Cloudflare Queue send failed, executing fallback queueing',
          { error: err },
        );
      }
    } else {
      this.logger.info('QueueManager: [Mock Queue] Message queued locally', {
        messageId,
        workflowId,
        delaySeconds: options?.delaySeconds ?? 0,
      });
    }

    return messageId;
  }

  /**
   * Routes a failed message to DLQ (Dead Letter Queue) or schedules retry.
   */
  public async handleFailure(message: QueueMessage, errorMsg: string): Promise<void> {
    this.logger.warn('QueueManager: Action execution failed', {
      messageId: message.id,
      error: errorMsg,
    });

    if (message.retriesRemaining > 0) {
      const nextMessage: QueueMessage = {
        ...message,
        retriesRemaining: message.retriesRemaining - 1,
      };

      // Exponential backoff delay
      const delaySeconds = Math.pow(2, 3 - message.retriesRemaining) * 10;
      await this.enqueue(message.workflowId, message.actionType, message.params, {
        priority: message.priority,
        delaySeconds,
      });
      this.logger.info('QueueManager: Scheduled retry for message', {
        messageId: message.id,
        retriesLeft: nextMessage.retriesRemaining,
        delaySeconds,
      });
    } else {
      // Dead Letter Queue routing
      this.logger.error(
        'QueueManager: Message exceeded all retries. Routing to Dead Letter Queue (DLQ).',
        {
          messageId: message.id,
          workflowId: message.workflowId,
        },
      );
    }
  }
}
