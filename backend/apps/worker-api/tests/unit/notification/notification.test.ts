// tests/unit/notification/notification.test.ts
import { describe, it, expect, vi } from 'vitest';
import { Hono } from 'hono';
import { TemplateManager } from '../../../src/modules/notification/TemplateManager';
import { NotificationEngine } from '../../../src/modules/notification/NotificationEngine';
import { PrebuiltAutomations } from '../../../src/modules/notification/PrebuiltAutomations';
import { notificationRoutes } from '../../../src/modules/notification/routes/notification.routes';

describe('Notification & Communication Platform Tests', () => {
  it('should compile templates with runtime variables', () => {
    const { subject, body } = TemplateManager.compile('morning_study_reminder', {
      studentName: 'Ayush',
      topicName: 'Binary Trees',
      durationMinutes: '45',
    });

    expect(subject).toBe('Start Your Day strong, Ayush!');
    expect(body).toContain('Binary Trees');
    expect(body).toContain('45 minutes');
  });

  it('should apply rate limits to prevent notification fatigue', async () => {
    const engine = new NotificationEngine();

    // Send 3 notifications - should pass
    for (let i = 0; i < 3; i++) {
      const res = await engine.sendNotification(
        'user-123',
        'email',
        'morning_study_reminder',
        { studentName: 'Ayush', topicName: `Trees ${i}`, durationMinutes: '30' },
        'studyReminders',
      );
      expect(res.success).toBe(true);
    }

    // Send 4th notification - should be blocked by rate limit fatigue protection
    const resBlocked = await engine.sendNotification(
      'user-123',
      'email',
      'morning_study_reminder',
      { studentName: 'Ayush', topicName: 'Trees 4', durationMinutes: '30' },
      'studyReminders',
    );
    expect(resBlocked.success).toBe(false);
    expect(resBlocked.reason).toBe('Blocked to prevent notification fatigue.');
  });

  it('should shield against duplicate spam notifications', async () => {
    const engine = new NotificationEngine();

    // Clean cache to test duplicate shield isolation
    const vars = { studentName: 'Raj', topicName: 'Graphs', durationMinutes: '30' };

    // Send first - success
    const r1 = await engine.sendNotification(
      'user-999',
      'email',
      'morning_study_reminder',
      vars,
      'studyReminders',
    );
    expect(r1.success).toBe(true);

    // Send second identical within 5 min - blocked by spam shield
    const r2 = await engine.sendNotification(
      'user-999',
      'email',
      'morning_study_reminder',
      vars,
      'studyReminders',
    );
    expect(r2.success).toBe(false);
    expect(r2.reason).toBe('Duplicate notification blocked by spam shield.');
  });

  it('should serve preferences and predict metrics in routes', async () => {
    const app = new Hono();
    app.route('/notify', notificationRoutes);

    const res = await app.request('/notify/preferences/user-456');
    expect(res.status).toBe(200);

    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.preferences.emailEnabled).toBe(true);
  });
});
