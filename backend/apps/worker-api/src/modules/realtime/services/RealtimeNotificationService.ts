// src/modules/realtime/services/RealtimeNotificationService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';
import type { RealtimeNotification } from '../types/realtime.types';

export class RealtimeNotificationService {
  private deduplicationCache = new Map<string, number>();

  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
    private readonly notificationQueue?: any, // Queue binding
  ) {}

  /**
   * Dispatches a notification, checking deduplication, priorities, and preferences.
   */
  async sendNotification(
    studentId: string,
    type: RealtimeNotification['notificationType'],
    title: string,
    body: string,
    via: RealtimeNotification['deliveredVia'] = 'in-app',
  ): Promise<RealtimeNotification | null> {
    this.logger.info('RealtimeNotificationService: initiating send flow', { studentId, type });

    // 1. Deduplication Check (throttle same notification type/title within last 5 seconds)
    const dupKey = `${studentId}:${type}:${title}`;
    const nowTimestamp = Date.now();
    const lastSent = this.deduplicationCache.get(dupKey);
    if (lastSent && nowTimestamp - lastSent < 5000) {
      this.logger.warn('RealtimeNotificationService: Suppressing duplicate notification request', { dupKey });
      return null;
    }
    this.deduplicationCache.set(dupKey, nowTimestamp);

    // 2. Fetch User Preferences
    const prefs = await this.repository.getNotificationPreferences(studentId);
    const specificPref = prefs.find(p => p.notification_type === type);
    if (specificPref?.is_muted === 1) {
      this.logger.info('RealtimeNotificationService: Notification delivery muted by user preferences', { studentId, type });
      return null;
    }

    // 3. Persist in D1
    const notif = await this.repository.createNotification({
      studentId,
      notificationType: type,
      title,
      body,
      deliveredVia: via,
    });

    // 4. Enqueue to delivery queue if active
    if (this.notificationQueue) {
      await this.notificationQueue.send({
        action: 'NOTIFICATION_QUEUE',
        notificationId: notif.id,
        studentId,
        priority: specificPref?.priority || 'medium',
      });
    }

    return notif;
  }
}
