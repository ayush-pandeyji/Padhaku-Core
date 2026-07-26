import type { Fetcher } from '@cloudflare/workers-types';
import type { INotificationService } from '../services/INotificationService';
import type {
  NotificationChannel,
  UserNotificationPreferences,
  NotificationDeliveryLog,
} from '../types/notification.types';

export class RemoteNotificationServiceAdapter implements INotificationService {
  constructor(private readonly fetcher: Fetcher) {}

  private async fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await this.fetcher.fetch(`http://notification-service${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`RemoteNotificationService error: ${res.statusText}`);
    }
    const body = (await res.json()) as any;
    if (body && typeof body === 'object' && 'data' in body) {
      return body.data as T;
    }
    return body as T;
  }

  public async sendNotification(
    userId: string,
    channel: NotificationChannel,
    templateSlug: string,
    variables: Record<string, string>,
    category: 'studyReminders' | 'assignments' | 'currentAffairs' | 'examAlerts',
    userPrefs?: UserNotificationPreferences,
  ): Promise<{ success: boolean; log?: NotificationDeliveryLog; reason?: string }> {
    return this.fetchJson<{ success: boolean; log?: NotificationDeliveryLog; reason?: string }>(
      '/v1/notifications/send',
      {
        method: 'POST',
        body: JSON.stringify({ userId, channel, templateSlug, variables, category, userPrefs }),
      },
    );
  }

  public predictEngagement(
    channel: NotificationChannel,
    hourOfDay: number,
  ): { successProbability: number; recommendChannel: NotificationChannel } {
    // Cannot make a synchronous fetch call inside this synchronous method.
    // Standard prediction weights: Telegram operates better in evenings, email in mornings
    let probability = 0.75;
    let recommendChannel: NotificationChannel = channel;

    if (hourOfDay >= 20 && channel === 'email') {
      probability = 0.35;
      recommendChannel = 'telegram';
    } else if (hourOfDay <= 9 && channel === 'telegram') {
      probability = 0.45;
      recommendChannel = 'email';
    }

    return {
      successProbability: probability,
      recommendChannel,
    };
  }
}
