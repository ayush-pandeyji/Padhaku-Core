// src/modules/notification/routes/notification.routes.ts
import { Hono } from 'hono';
import { sendSuccess } from '../../../utils/response.utils';
import { NotificationEngine } from '../NotificationEngine';
import { INotificationService } from '../services/INotificationService';
import { RemoteNotificationServiceAdapter } from '../adapters/RemoteNotificationServiceAdapter';
import type { UserNotificationPreferences } from '../types/notification.types';

const notificationRoutes = new Hono();

const getNotificationService = (c: any): INotificationService => {
  if (c.env?.NOTIFICATION_SERVICE) {
    return new RemoteNotificationServiceAdapter(c.env.NOTIFICATION_SERVICE);
  }
  return new NotificationEngine();
};

// Get mock user notification preferences
notificationRoutes.get('/preferences/:userId', (c) => {
  const userId = c.req.param('userId');
  const prefs: UserNotificationPreferences = {
    userId,
    emailEnabled: true,
    whatsappEnabled: true,
    telegramEnabled: false,
    inAppEnabled: true,
    categories: {
      studyReminders: true,
      assignments: true,
      currentAffairs: false,
      examAlerts: true
    }
  };
  return sendSuccess(c, { preferences: prefs }, 200);
});

// Send custom notification
notificationRoutes.post('/send', async (c) => {
  const body = await c.req.json() as {
    userId: string;
    channel: any;
    templateSlug: string;
    variables: Record<string, string>;
    category: any;
  };
  const service = getNotificationService(c);
  const result = await service.sendNotification(
    body.userId,
    body.channel,
    body.templateSlug,
    body.variables,
    body.category
  );
  return sendSuccess(c, result, 200);
});

// Query fatigue predictions
notificationRoutes.get('/predict', (c) => {
  const channel = c.req.query('channel') || 'email';
  const hourStr = c.req.query('hour') || '12';
  const service = getNotificationService(c);
  const prediction = service.predictEngagement(channel as any, Number(hourStr));
  return sendSuccess(c, prediction, 200);
});

export { notificationRoutes };
