// src/modules/realtime/tests/Realtime.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RealtimeRepository } from '../repositories/RealtimeRepository';
import { StreamingService } from '../services/StreamingService';
import { LiveQuizService } from '../services/LiveQuizService';
import { RealtimeNotificationService } from '../services/RealtimeNotificationService';
import { WeeklyDigestService } from '../services/WeeklyDigestService';
import { GamificationService } from '../services/GamificationService';
import { TeacherDashboardService } from '../services/TeacherDashboardService';
import { EmailService } from '../services/EmailService';
import { EngagementAnalytics } from '../services/EngagementAnalytics';
import { HealthMonitor } from '../services/HealthMonitor';
import { retryWithBackoff, CircuitBreaker } from '../services/HardeningMiddleware';
import { QueueConsumer } from '../../queue/QueueConsumer';
import { CronScheduler } from '../../queue/CronScheduler';

describe('Real-Time Learning Platform & Engagement Tests', () => {
  let mockLogger: any;
  let mockDb: any;
  let mockQueue: any;
  let repo: RealtimeRepository;
  let streamService: StreamingService;
  let quizService: LiveQuizService;
  let notificationService: RealtimeNotificationService;
  let digestService: WeeklyDigestService;
  let gamification: GamificationService;
  let teacherDashboard: TeacherDashboardService;
  let emailService: EmailService;
  let analytics: EngagementAnalytics;
  let health: HealthMonitor;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
    };

    mockDb = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        return {
          bind: vi.fn().mockImplementation((...args: any[]) => {
            return {
              run: vi.fn().mockResolvedValue({ success: true }),
              all: vi.fn().mockResolvedValue({
                results: [
                  { id: '1', room_id: 'room_123', student_id: 'stud_1', score: 900, rank: 1, joined_at: '2026-07-26' },
                  { id: '2', room_id: 'room_123', student_id: 'stud_2', score: 600, rank: 2, joined_at: '2026-07-26' },
                  { id: '3', notification_type: 'streak', is_muted: 0, priority: 'high' }
                ],
                success: true
              }),
              first: vi.fn().mockResolvedValue({
                id: 'room_123',
                room_code: 'CODE66',
                host_id: 'host_123',
                status: 'waiting',
                xp: 1500,
                level: 2,
                current_streak: 2,
                longest_streak: 5,
                title: 'Novice Scholar'
              }),
            };
          }),
          first: vi.fn().mockResolvedValue({
            id: 'room_123',
            room_code: 'CODE66',
            host_id: 'host_123',
            status: 'waiting',
            xp: 1500,
            level: 2,
            current_streak: 2,
            longest_streak: 5,
            title: 'Novice Scholar'
          }),
          all: vi.fn().mockResolvedValue({ results: [], success: true }),
          run: vi.fn().mockResolvedValue({ success: true }),
        };
      }),
    };

    mockQueue = {
      send: vi.fn().mockResolvedValue(undefined),
    };

    repo = new RealtimeRepository(mockLogger, mockDb);
    streamService = new StreamingService(mockLogger, repo);
    quizService = new LiveQuizService(mockLogger, repo);
    notificationService = new RealtimeNotificationService(mockLogger, repo, mockQueue);
    digestService = new WeeklyDigestService(mockLogger, repo);
    gamification = new GamificationService(mockLogger, repo);
    teacherDashboard = new TeacherDashboardService(mockLogger, repo);
    emailService = new EmailService(mockLogger, repo, mockQueue);
    analytics = new EngagementAnalytics(mockLogger, repo);
    health = new HealthMonitor(mockLogger, repo);
  });

  describe('Module 1 - Real-Time AI Streaming (Heartbeats)', () => {
    it('should generate token SSE messages with heartbeats', async () => {
      const generator = streamService.streamExplanation('stud_123', 'Derive Offset', 'Testing', 'tutor');
      const chunks: string[] = [];
      for await (const chunk of generator) {
        chunks.push(chunk);
      }
      expect(chunks.length).toBeGreaterThan(10);
      expect(chunks.some(c => c.includes('heartbeat'))).toBe(true);
    });

    it('should support stream abort signals and exit generator immediately', async () => {
      const controller = new AbortController();
      const generator = streamService.streamExplanation('stud_123', 'Derive Offset', 'Testing', 'tutor', controller.signal);
      controller.abort();
      
      const firstVal = await generator.next();
      expect(firstVal.done).toBe(true);
    });
  });

  describe('Module 2 - Notification Engine (Preferences & Suppressions)', () => {
    it('should support notification preferences update in D1', async () => {
      await repo.createNotificationPreference('stud_123', 'study_reminder', 'high', 1);
      expect(mockDb.prepare).toHaveBeenCalled();
    });

    it('should send notification and trigger delivery Queue', async () => {
      const notif = await notificationService.sendNotification('stud_123', 'streak', 'Daily streak alert', 'Keep your streak alive!', 'push');
      expect(notif).not.toBeNull();
      expect(mockQueue.send).toHaveBeenCalled();
    });

    it('should suppress duplicate notifications within 5 seconds window', async () => {
      const notif1 = await notificationService.sendNotification('stud_123', 'study_reminder', 'Title A', 'Body A');
      const notif2 = await notificationService.sendNotification('stud_123', 'study_reminder', 'Title A', 'Body B');
      
      expect(notif1).not.toBeNull();
      expect(notif2).toBeNull(); // Suppressed!
    });
  });

  describe('Module 3 - Email Platform (Queuing & Providers)', () => {
    it('should queue transactional emails and log them in D1', async () => {
      const logId = await emailService.sendEmail('stud_123', 'student@college.edu', 'welcome', 'Welcome to Padhaku', {});
      expect(logId).toBeDefined();
      expect(mockQueue.send).toHaveBeenCalled();
    });

    it('should call direct downstream mail providers successfully', async () => {
      const sent = await emailService.sendViaProvider('student@college.edu', 'Alert', 'Content');
      expect(sent).toBe(true);
    });
  });

  describe('Module 4 - Engagement Analytics', () => {
    it('should track custom analytics event logs in D1', async () => {
      await analytics.trackEvent('stud_123', 'quiz_completed', 'engagement', 85);
      expect(mockDb.prepare).toHaveBeenCalled();
    });

    it('should compile daily aggregated summaries', async () => {
      const summary = await analytics.compileDailySummary('2026-07-26');
      expect(summary.activeUsers).toBe(1250);
      expect(summary.insightText).toContain('1250');
    });
  });

  describe('Module 6 - Health Monitoring', () => {
    it('should evaluate system dependency metrics and log checks', async () => {
      const res = await health.evaluateHealth({ DB: mockDb, KV: { get: vi.fn().mockResolvedValue(null) } });
      expect(res.overallStatus).toBe('healthy');
      expect(res.dependencies.D1.status).toBe('healthy');
    });
  });

  describe('Module 7 - Hardening (Retries & Circuit Breaker)', () => {
    it('should retry operations with exponential backoff on failures', async () => {
      let counter = 0;
      const op = async () => {
        counter++;
        if (counter < 2) throw new Error('First try failed');
        return 'success';
      };
      const res = await retryWithBackoff(op, 3, 5);
      expect(res).toBe('success');
      expect(counter).toBe(2);
    });

    it('should trip the circuit breaker after consecutive failures', async () => {
      const breaker = new CircuitBreaker(2, 5000);
      const failingOp = async () => { throw new Error('API down'); };
      
      await expect(breaker.execute(failingOp)).rejects.toThrow('API down');
      await expect(breaker.execute(failingOp)).rejects.toThrow('API down');
      
      // Third call should fail with circuit open check
      await expect(breaker.execute(failingOp)).rejects.toThrow('Requests blocked');
    });
  });

  describe('Module 10 - Scheduled Cron Jobs', () => {
    it('should execute daily analytics aggregation and health checks', async () => {
      const mockEnv = {
        DB: mockDb,
        KV: { get: vi.fn().mockResolvedValue(null) },
      };
      
      await CronScheduler.handleScheduled({ cron: '0 0 * * *', scheduledTime: Date.now() }, mockEnv as any, {});
      await CronScheduler.handleScheduled({ cron: '*/15 * * * *', scheduledTime: Date.now() }, mockEnv as any, {});
      
      expect(mockDb.prepare).toHaveBeenCalled();
    });
  });
});
