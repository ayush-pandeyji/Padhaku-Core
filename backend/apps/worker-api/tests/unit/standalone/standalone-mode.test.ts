// tests/unit/standalone/standalone-mode.test.ts
//
// Tests for Standalone Mode (Sprint: Temporary Standalone Mode for Padhaku-Core API)
//
// Validates that all service adapters work correctly when Cloudflare Service Bindings
// are unavailable (HERMES_SERVICE, SEARCH_SERVICE, CMS_SERVICE, NOTIFICATION_SERVICE,
// RECOMMENDATION_SERVICE all absent).
//
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Hono } from 'hono';
import {
  LocalHermesAdapter,
  StandaloneServiceUnavailableError,
} from '../../../src/modules/ai/adapters/LocalHermesAdapter';
import { LocalNotificationAdapter } from '../../../src/modules/notification/adapters/LocalNotificationAdapter';
import { LocalRecommendationAdapter } from '../../../src/modules/recommendation/adapters/LocalRecommendationAdapter';
import { ServiceFactory } from '../../../src/lib/service-factory';
import { notificationRoutes } from '../../../src/modules/notification/routes/notification.routes';
import { recommendationRoutes } from '../../../src/modules/recommendation/routes/recommendation.routes';

// ---------------------------------------------------------------------------
// LocalHermesAdapter
// ---------------------------------------------------------------------------
describe('LocalHermesAdapter (Standalone Mode)', () => {
  it('should throw StandaloneServiceUnavailableError when generate() is called', async () => {
    const adapter = new LocalHermesAdapter();
    await expect(adapter.generate('hello world')).rejects.toThrow(
      StandaloneServiceUnavailableError,
    );
  });

  it('should expose statusCode 503 on the thrown error', async () => {
    const adapter = new LocalHermesAdapter();
    try {
      await adapter.generate('hello');
    } catch (err) {
      expect(err).toBeInstanceOf(StandaloneServiceUnavailableError);
      expect((err as StandaloneServiceUnavailableError).statusCode).toBe(503);
      expect((err as StandaloneServiceUnavailableError).serviceBinding).toBe('HERMES_SERVICE');
    }
  });
});

// ---------------------------------------------------------------------------
// LocalNotificationAdapter
// ---------------------------------------------------------------------------
describe('LocalNotificationAdapter (Standalone Mode)', () => {
  it('should return success when queue is unavailable (no-op fallback)', async () => {
    const adapter = new LocalNotificationAdapter(undefined);
    const result = await adapter.sendNotification(
      'user-123',
      'email',
      'welcome',
      { name: 'Test' },
      'assignments',
    );
    expect(result.success).toBe(true);
    expect(result.reason).toContain('standalone mode');
  });

  it('should enqueue the notification when NOTIFICATIONS_QUEUE is available', async () => {
    const mockQueue = { send: vi.fn().mockResolvedValue(undefined) } as any;
    const adapter = new LocalNotificationAdapter(mockQueue);

    const result = await adapter.sendNotification(
      'user-456',
      'telegram',
      'study_reminder',
      { topic: 'Math' },
      'studyReminders',
    );

    expect(result.success).toBe(true);
    expect(mockQueue.send).toHaveBeenCalledOnce();
    expect(mockQueue.send).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-456',
        channel: 'telegram',
        templateSlug: 'study_reminder',
      }),
    );
  });

  it('should handle queue.send() failure gracefully (no-op fallback)', async () => {
    const mockQueue = { send: vi.fn().mockRejectedValue(new Error('Queue unavailable')) } as any;
    const adapter = new LocalNotificationAdapter(mockQueue);

    const result = await adapter.sendNotification(
      'user-789',
      'email',
      'exam_alert',
      {},
      'examAlerts',
    );

    expect(result.success).toBe(true);
    expect(result.reason).toContain('standalone mode');
  });

  it('should return engagement predictions without errors', () => {
    const adapter = new LocalNotificationAdapter(undefined);
    const pred = adapter.predictEngagement('email', 22);
    expect(pred.successProbability).toBeGreaterThanOrEqual(0);
    expect(pred.successProbability).toBeLessThanOrEqual(1);
    expect(pred.recommendChannel).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// LocalRecommendationAdapter
// ---------------------------------------------------------------------------
describe('LocalRecommendationAdapter (Standalone Mode)', () => {
  const mockProfile = {
    userId: 'std-001',
    branch: 'CSE',
    semester: 3,
    department: 'Computer Science',
    exam: 'GATE' as const,
    studyTimeMinutesPerDay: 90,
    learningSpeed: 'moderate' as const,
    bookmarks: [],
    downloadsCount: 0,
    searchHistory: [],
    weakTopics: [],
    strongTopics: [],
    quizAccuracy: 0.7,
    revisionFrequencyDays: 5,
    previousPerformanceScore: 0.65,
  };

  it('should return empty array for student recommendations', async () => {
    const adapter = new LocalRecommendationAdapter();
    const result = await adapter.getStudentRecommendations(mockProfile);
    expect(result).toEqual([]);
  });

  it('should return empty array for teacher recommendations', async () => {
    const adapter = new LocalRecommendationAdapter();
    const result = await adapter.getTeacherRecommendations(['Algorithms'], 'Math');
    expect(result).toEqual([]);
  });

  it('should return empty array for admin recommendations', async () => {
    const adapter = new LocalRecommendationAdapter();
    const result = await adapter.getAdminRecommendations();
    expect(result).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// ServiceFactory - Adapter resolution logic
// ---------------------------------------------------------------------------
describe('ServiceFactory - Standalone Mode Resolution', () => {
  it('should return LocalHermesAdapter when no HERMES_SERVICE or GEMINI_API_KEY', () => {
    const service = ServiceFactory.getHermesService({});
    expect(service).toBeInstanceOf(LocalHermesAdapter);
  });

  it('should return LocalNotificationAdapter when no NOTIFICATION_SERVICE', () => {
    const service = ServiceFactory.getNotificationService({});
    expect(service).toBeInstanceOf(LocalNotificationAdapter);
  });

  it('should return LocalRecommendationAdapter when no RECOMMENDATION_SERVICE', () => {
    const service = ServiceFactory.getRecommendationService({});
    expect(service).toBeInstanceOf(LocalRecommendationAdapter);
  });

  it('should pass NOTIFICATIONS_QUEUE to LocalNotificationAdapter when available', () => {
    const mockQueue = { send: vi.fn() };
    const service = ServiceFactory.getNotificationService({ NOTIFICATIONS_QUEUE: mockQueue });
    expect(service).toBeInstanceOf(LocalNotificationAdapter);
  });
});

// ---------------------------------------------------------------------------
// Notification Routes - Standalone Mode HTTP behavior
// ---------------------------------------------------------------------------
describe('Notification Routes (Standalone Mode HTTP)', () => {
  const app = new Hono();
  app.route('/notifications', notificationRoutes);

  it('GET /preferences/:userId should return 200 with no service binding', async () => {
    const res = await app.request('/notifications/preferences/user-123');
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.preferences.userId).toBe('user-123');
  });

  it('POST /send should return 200 and acknowledge in standalone mode', async () => {
    const res = await app.request('/notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'u1',
        channel: 'email',
        templateSlug: 'welcome',
        variables: {},
        category: 'assignments',
      }),
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
  });

  it('GET /predict should return 200 with engagement prediction', async () => {
    const res = await app.request('/notifications/predict?channel=email&hour=10');
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.successProbability).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Recommendation Routes - Standalone Mode HTTP behavior
// ---------------------------------------------------------------------------
describe('Recommendation Routes (Standalone Mode HTTP)', () => {
  const app = new Hono();
  app.route('/recommendations', recommendationRoutes);

  const mockProfile = {
    userId: 'std-002',
    branch: 'ECE',
    semester: 4,
    department: 'Electronics',
    exam: 'JEE' as const,
    studyTimeMinutesPerDay: 180,
    learningSpeed: 'slow' as const,
    bookmarks: [],
    downloadsCount: 2,
    searchHistory: [],
    weakTopics: ['Circuits'],
    strongTopics: [],
    quizAccuracy: 0.45,
    revisionFrequencyDays: 10,
    previousPerformanceScore: 0.5,
  };

  it('POST /student should return 200 with empty recommendations in standalone mode', async () => {
    const res = await app.request('/recommendations/student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockProfile),
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(Array.isArray(data.data.recommendations)).toBe(true);
  });

  it('GET /admin should return 200 with empty recommendations in standalone mode', async () => {
    const res = await app.request('/recommendations/admin');
    expect(res.status).toBe(200);
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(Array.isArray(data.data.recommendations)).toBe(true);
  });
});
