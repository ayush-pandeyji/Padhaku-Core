// src/modules/notification/CommunicationPublisher.ts
import { Logger } from '../../lib/logger/logger.service';
import type { 
  NotificationChannel, 
  NotificationDeliveryLog 
} from './types/notification.types';

export class CommunicationPublisher {
  private readonly logger = Logger;

  /**
   * Dispatches the compiled notification body to the specific channel.
   * Emits telemetry updates (Open rate, clicks) for analytics.
   */
  public async publish(
    userId: string,
    channel: NotificationChannel,
    templateSlug: string,
    subject: string,
    body: string,
    variables: Record<string, string>
  ): Promise<NotificationDeliveryLog> {
    const deliveryId = `del-${crypto.randomUUID()}`;
    this.logger.info(`CommunicationPublisher: Dispatching via ${channel.toUpperCase()}`, {
      deliveryId,
      userId,
      templateSlug,
    });

    // Simulate Network dispatch latency
    await new Promise(resolve => setTimeout(resolve, 10));

    // Mock Delivery Outcomes: 98% delivery success, 80% open rate, 40% click rate
    const rand = Math.random();
    const isSent = rand < 0.98;
    const isOpened = isSent && rand < 0.80;
    const isClicked = isOpened && rand < 0.40;

    const logEntry: NotificationDeliveryLog = {
      id: deliveryId,
      userId,
      channel,
      templateSlug,
      status: isSent ? 'sent' : 'failed',
      sentAt: new Date().toISOString(),
      variablesUsed: variables,
    };

    if (!isSent) {
      logEntry.error = 'Carrier Gateway connection timeout.';
      this.logger.warn(`CommunicationPublisher: Gateway failed for ${channel}`, { deliveryId });
      return logEntry;
    }

    logEntry.status = 'delivered';

    if (isOpened) {
      logEntry.status = 'opened';
      logEntry.openedAt = new Date().toISOString();
      
      if (isClicked) {
        logEntry.status = 'clicked';
        logEntry.clickedAt = new Date().toISOString();
      }
    }

    this.logger.info(`CommunicationPublisher: Finished delivery telemetry`, {
      deliveryId,
      status: logEntry.status,
    });

    return logEntry;
  }
}
