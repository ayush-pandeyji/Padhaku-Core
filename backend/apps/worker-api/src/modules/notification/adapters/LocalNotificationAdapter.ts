// src/modules/notification/adapters/LocalNotificationAdapter.ts
//
// Standalone Mode Local Adapter for Notification Service.
// Used when NOTIFICATION_SERVICE binding is unavailable (downstream Worker not deployed).
// Writes notification jobs into the NOTIFICATIONS_QUEUE instead of calling the remote Worker.
// Falls back to no-op with success acknowledgement when queue binding is also unavailable.
//
// To switch back to distributed mode:
//   1. Uncomment the NOTIFICATION_SERVICE binding in wrangler.jsonc
//   2. The notification.routes.ts will automatically route to RemoteNotificationServiceAdapter
//
import { Logger } from '../../../lib/logger/logger.service';
import type { INotificationService } from '../services/INotificationService';
import type {
  NotificationChannel,
  UserNotificationPreferences,
  NotificationDeliveryLog,
} from '../types/notification.types';

/**
 * LocalNotificationAdapter implements INotificationService in standalone mode.
 *
 * Behavior:
 * - If NOTIFICATIONS_QUEUE binding is available: enqueues notification job for async processing.
 * - If queue is also unavailable: logs and returns a success-acknowledged no-op (never crashes).
 *
 * This ensures the API Gateway continues operating without the Notification Worker.
 */
export class LocalNotificationAdapter implements INotificationService {
  private readonly logger = Logger;

  constructor(private readonly notificationsQueue?: Queue<unknown>) {}

  public async sendNotification(
    userId: string,
    channel: NotificationChannel,
    templateSlug: string,
    variables: Record<string, string>,
    category: 'studyReminders' | 'assignments' | 'currentAffairs' | 'examAlerts',
    userPrefs?: UserNotificationPreferences,
  ): Promise<{ success: boolean; log?: NotificationDeliveryLog; reason?: string }> {
    const payload = { userId, channel, templateSlug, variables, category, userPrefs };

    if (this.notificationsQueue) {
      try {
        await this.notificationsQueue.send(payload);
        this.logger.info('LocalNotificationAdapter: enqueued notification job', {
          userId,
          channel,
          templateSlug,
        });
        return {
          success: true,
          reason:
            'Notification job enqueued for async processing via NOTIFICATIONS_QUEUE (standalone mode).',
        };
      } catch (err) {
        this.logger.warn('LocalNotificationAdapter: queue send failed, falling back to no-op', {
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    // No queue available – acknowledge gracefully without crashing
    this.logger.info(
      'LocalNotificationAdapter: no-op notification (NOTIFICATION_SERVICE and NOTIFICATIONS_QUEUE both unavailable)',
      {
        userId,
        channel,
        templateSlug,
      },
    );

    return {
      success: true,
      reason:
        'Notification acknowledged (standalone mode - no downstream service or queue available).',
    };
  }

  public predictEngagement(
    channel: NotificationChannel,
    hourOfDay: number,
  ): { successProbability: number; recommendChannel: NotificationChannel } {
    // In-process heuristic – same as NotificationEngine, no remote call needed
    let probability = 0.75;
    let recommendChannel: NotificationChannel = channel;

    if (hourOfDay >= 20 && channel === 'email') {
      probability = 0.35;
      recommendChannel = 'telegram';
    } else if (hourOfDay <= 9 && channel === 'telegram') {
      probability = 0.45;
      recommendChannel = 'email';
    }

    return { successProbability: probability, recommendChannel };
  }
}
