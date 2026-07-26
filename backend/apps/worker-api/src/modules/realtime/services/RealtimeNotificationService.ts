// src/modules/realtime/services/RealtimeNotificationService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';
import type { RealtimeNotification } from '../types/realtime.types';

export class RealtimeNotificationService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
    private readonly notificationQueue?: any, // Queue binding
  ) {}

  /**
   * Dispatches a notification, persisting in D1 and queueing asynchronous delivery.
   */
  async sendNotification(
    studentId: string,
    type: RealtimeNotification['notificationType'],
    title: string,
    body: string,
    via: RealtimeNotification['deliveredVia'] = 'in-app',
  ): Promise<RealtimeNotification> {
    this.logger.info('RealtimeNotificationService: sending notification', { studentId, type });

    const notif = await this.repository.createNotification({
      studentId,
      notificationType: type,
      title,
      body,
      deliveredVia: via,
    });

    // Enqueue if queue binding is present
    if (this.notificationQueue) {
      await this.notificationQueue.send({
        action: 'NOTIFICATION_QUEUE',
        notificationId: notif.id,
        studentId,
      });
    }

    return notif;
  }
}
