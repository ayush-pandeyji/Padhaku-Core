// src/modules/notification/PrebuiltAutomations.ts
import { NotificationEngine } from './NotificationEngine';
import type { UserNotificationPreferences } from './types/notification.types';

export class PrebuiltAutomations {
  private static readonly engine = new NotificationEngine();

  /**
   * Morning Study Reminder Trigger
   */
  public static async triggerMorningStudyReminder(
    userId: string,
    studentName: string,
    topicName: string,
    durationMinutes: number,
    prefs?: UserNotificationPreferences,
  ) {
    return this.engine.sendNotification(
      userId,
      'email',
      'morning_study_reminder',
      { studentName, topicName, durationMinutes: String(durationMinutes) },
      'studyReminders',
      prefs,
    );
  }

  /**
   * Evening Revision Reminder
   */
  public static async triggerEveningRevisionReminder(
    userId: string,
    studentName: string,
    topicName: string,
    prefs?: UserNotificationPreferences,
  ) {
    return this.engine.sendNotification(
      userId,
      'telegram',
      'evening_revision_reminder',
      { studentName, topicName },
      'studyReminders',
      prefs,
    );
  }

  /**
   * Daily Current Affairs Digest
   */
  public static async triggerDailyCurrentAffairs(
    userId: string,
    date: string,
    digestContent: string,
    prefs?: UserNotificationPreferences,
  ) {
    return this.engine.sendNotification(
      userId,
      'email',
      'daily_current_affairs',
      { date, digestContent },
      'currentAffairs',
      prefs,
    );
  }

  /**
   * Exam Countdown Alert
   */
  public static async triggerExamCountdown(
    userId: string,
    examName: string,
    daysLeft: number,
    prefs?: UserNotificationPreferences,
  ) {
    return this.engine.sendNotification(
      userId,
      'whatsapp',
      'exam_countdown',
      { examName, daysLeft: String(daysLeft) },
      'examAlerts',
      prefs,
    );
  }

  /**
   * Low Performance alert
   */
  public static async triggerLowPerformanceAlert(
    userId: string,
    studentName: string,
    accuracy: number,
    topicName: string,
    prefs?: UserNotificationPreferences,
  ) {
    return this.engine.sendNotification(
      userId,
      'in_app',
      'low_performance_alert',
      { studentName, accuracy: String(accuracy), topicName },
      'studyReminders',
      prefs,
    );
  }

  /**
   * Unlock achievement badge alert
   */
  public static async triggerHighAchievementBadge(
    userId: string,
    studentName: string,
    badgeName: string,
    streakCount: number,
    prefs?: UserNotificationPreferences,
  ) {
    return this.engine.sendNotification(
      userId,
      'in_app',
      'high_achievement_badge',
      { studentName, badgeName, streakCount: String(streakCount) },
      'studyReminders',
      prefs,
    );
  }
}
