import type {
  NotificationChannel,
  UserNotificationPreferences,
  NotificationDeliveryLog,
} from '../types/notification.types';

export interface INotificationService {
  sendNotification(
    userId: string,
    channel: NotificationChannel,
    templateSlug: string,
    variables: Record<string, string>,
    category: 'studyReminders' | 'assignments' | 'currentAffairs' | 'examAlerts',
    userPrefs?: UserNotificationPreferences,
  ): Promise<{ success: boolean; log?: NotificationDeliveryLog; reason?: string }>;

  predictEngagement(
    channel: NotificationChannel,
    hourOfDay: number,
  ): { successProbability: number; recommendChannel: NotificationChannel };
}
