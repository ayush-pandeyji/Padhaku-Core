// src/modules/notification/NotificationEngine.ts
import { Logger } from '../../lib/logger/logger.service';
import { TemplateManager } from './TemplateManager';
import { CommunicationPublisher } from './CommunicationPublisher';
import type {
  NotificationChannel,
  UserNotificationPreferences,
  NotificationDeliveryLog,
} from './types/notification.types';

import { INotificationService } from './services/INotificationService';

export class NotificationEngine implements INotificationService {
  private readonly logger = Logger;
  private readonly publisher = new CommunicationPublisher();

  // Simple in-memory cache to represent spam protection duplicate checking
  private static readonly duplicateShieldCache = new Map<string, number>();

  // Simple in-memory count for daily rate limiting to avoid fatigue
  private static readonly dailyFatigueCounter = new Map<string, { count: number; date: string }>();

  /**
   * Dispatches a notification if validation shields, user preferences, and rate limits pass.
   */
  public async sendNotification(
    userId: string,
    channel: NotificationChannel,
    templateSlug: string,
    variables: Record<string, string>,
    category: 'studyReminders' | 'assignments' | 'currentAffairs' | 'examAlerts',
    userPrefs?: UserNotificationPreferences,
  ): Promise<{ success: boolean; log?: NotificationDeliveryLog; reason?: string }> {
    // 1. Verify User Preferences
    if (userPrefs) {
      const channelEnabled = this.isChannelEnabled(channel, userPrefs);
      const categoryEnabled = userPrefs.categories[category];
      if (!channelEnabled || !categoryEnabled) {
        this.logger.info('NotificationEngine: user preferences block sending', {
          userId,
          channel,
          category,
        });
        return { success: false, reason: 'Category or Channel disabled by user preference.' };
      }
    }

    // 2. Spam Protection / Duplicate Check (5 min throttle)
    const duplicateKey = `${userId}:${templateSlug}:${JSON.stringify(variables)}`;
    const lastSentTime = NotificationEngine.duplicateShieldCache.get(duplicateKey);
    const now = Date.now();
    if (lastSentTime && now - lastSentTime < 300000) {
      this.logger.warn('NotificationEngine: Duplicate notification shielded.', {
        userId,
        templateSlug,
      });
      return { success: false, reason: 'Duplicate notification blocked by spam shield.' };
    }
    NotificationEngine.duplicateShieldCache.set(duplicateKey, now);

    // 3. Rate Limiting / Fatigue Control (Max 3/day)
    const todayStr = new Date().toISOString().split('T')[0];
    const fatigueRecord = NotificationEngine.dailyFatigueCounter.get(userId);
    if (fatigueRecord && fatigueRecord.date === todayStr) {
      if (fatigueRecord.count >= 3) {
        this.logger.warn(
          'NotificationEngine: Daily notification quota exceeded to avoid fatigue.',
          { userId },
        );
        return { success: false, reason: 'Blocked to prevent notification fatigue.' };
      }
      fatigueRecord.count++;
    } else {
      NotificationEngine.dailyFatigueCounter.set(userId, { count: 1, date: todayStr });
    }

    // 4. Resolve and compile template
    try {
      const { subject, body } = TemplateManager.compile(templateSlug, variables);

      // 5. Publish to communication channel
      const deliveryLog = await this.publisher.publish(
        userId,
        channel,
        templateSlug,
        subject,
        body,
        variables,
      );

      return { success: true, log: deliveryLog };
    } catch (err) {
      const error = err as Error;
      this.logger.error('NotificationEngine: Failed to compile or publish notification', {
        templateSlug,
        error,
      });
      return { success: false, reason: error.message };
    }
  }

  /**
   * AI-Assisted Fatigue prediction (Mock)
   */
  public predictEngagement(
    channel: NotificationChannel,
    hourOfDay: number,
  ): { successProbability: number; recommendChannel: NotificationChannel } {
    // Standard AI prediction weights: Telegram operates better in evenings, email in mornings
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

  private isChannelEnabled(
    channel: NotificationChannel,
    prefs: UserNotificationPreferences,
  ): boolean {
    switch (channel) {
      case 'email':
        return prefs.emailEnabled;
      case 'whatsapp':
        return prefs.whatsappEnabled;
      case 'telegram':
        return prefs.telegramEnabled;
      case 'in_app':
        return prefs.inAppEnabled;
      default:
        return false;
    }
  }
}
