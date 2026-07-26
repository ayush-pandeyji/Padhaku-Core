// src/modules/notification/TemplateManager.ts
import { NotificationTemplate } from './types/notification.types';

export class TemplateManager {
  private static readonly templatesRegistry: Record<string, NotificationTemplate> = {
    morning_study_reminder: {
      slug: 'morning_study_reminder',
      subjectTemplate: 'Start Your Day strong, {{studentName}}!',
      bodyTemplate:
        '# Study Checklist\nHi {{studentName}},\nToday is the day to master **{{topicName}}**. Your daily target is **{{durationMinutes}} minutes**. Make it count!',
      version: '1.0.0',
      language: 'en',
      variables: ['studentName', 'topicName', 'durationMinutes'],
    },
    evening_revision_reminder: {
      slug: 'evening_revision_reminder',
      subjectTemplate: 'Time to revise, {{studentName}}',
      bodyTemplate:
        'Hey {{studentName}},\nTake 15 minutes to review formula sheets on **{{topicName}}** to boost retention.',
      version: '1.0.0',
      language: 'en',
      variables: ['studentName', 'topicName'],
    },
    daily_current_affairs: {
      slug: 'daily_current_affairs',
      subjectTemplate: 'Daily Digest: {{date}}',
      bodyTemplate:
        '# Daily News Curation\nHere is your daily engineering and tech brief for {{date}}:\n\n{{digestContent}}',
      version: '1.1.0',
      language: 'en',
      variables: ['date', 'digestContent'],
    },
    exam_countdown: {
      slug: 'exam_countdown',
      subjectTemplate: '{{examName}} Countdown: {{daysLeft}} Days Left!',
      bodyTemplate:
        '# Exam Alert\nAttention: **{{daysLeft}} days** remain until your **{{examName}}** examination. Review your personalized study calendar to lock in concepts.',
      version: '1.0.0',
      language: 'en',
      variables: ['examName', 'daysLeft'],
    },
    low_performance_alert: {
      slug: 'low_performance_alert',
      subjectTemplate: 'Learning Support: Action Needed',
      bodyTemplate:
        "Hi {{studentName}},\nWe noticed a drop in your recent accuracy ({{accuracy}}%). Let's review revision sheets on **{{topicName}}** together!",
      version: '1.0.0',
      language: 'en',
      variables: ['studentName', 'accuracy', 'topicName'],
    },
    high_achievement_badge: {
      slug: 'high_achievement_badge',
      subjectTemplate: 'Unlocks Badge: {{badgeName}}! 🏆',
      bodyTemplate:
        'Congratulations {{studentName}}!\nYou have unlocked the **{{badgeName}}** badge by keeping a study streak of {{streakCount}} days.',
      version: '1.0.0',
      language: 'en',
      variables: ['studentName', 'badgeName', 'streakCount'],
    },
  };

  /**
   * Compiles template body and subject with variable replacements.
   */
  public static compile(
    slug: string,
    variables: Record<string, string>,
  ): { subject: string; body: string } {
    const template = this.templatesRegistry[slug];
    if (!template) {
      throw new Error(`Template not found in registry: ${slug}`);
    }

    let subject = template.subjectTemplate || '';
    let body = template.bodyTemplate;

    // Apply regex variable interpolation
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      subject = subject.replace(placeholder, value);
      body = body.replace(placeholder, value);
    }

    return { subject, body };
  }

  /**
   * Retrieve direct template info.
   */
  public static getTemplate(slug: string): NotificationTemplate | undefined {
    return this.templatesRegistry[slug];
  }
}
