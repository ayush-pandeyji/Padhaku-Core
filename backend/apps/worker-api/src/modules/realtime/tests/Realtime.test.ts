// src/modules/realtime/tests/Realtime.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RealtimeRepository } from '../repositories/RealtimeRepository';
import { StreamingService } from '../services/StreamingService';
import { LiveQuizService } from '../services/LiveQuizService';
import { RealtimeNotificationService } from '../services/RealtimeNotificationService';
import { WeeklyDigestService } from '../services/WeeklyDigestService';
import { GamificationService } from '../services/GamificationService';
import { TeacherDashboardService } from '../services/TeacherDashboardService';
import { QueueConsumer } from '../../queue/QueueConsumer';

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
    streamService = new StreamingService(mockLogger);
    quizService = new LiveQuizService(mockLogger, repo);
    notificationService = new RealtimeNotificationService(mockLogger, repo, mockQueue);
    digestService = new WeeklyDigestService(mockLogger, repo);
    gamification = new GamificationService(mockLogger, repo);
    teacherDashboard = new TeacherDashboardService(mockLogger, repo);
  });

  describe('Module 1 - Real-Time AI Streaming', () => {
    it('should generate token-by-token SSE messages', async () => {
      const generator = streamService.streamExplanation('Derive Page Table Offset', 'Testing');
      const chunks: string[] = [];
      for await (const chunk of generator) {
        chunks.push(chunk);
      }
      expect(chunks.length).toBeGreaterThan(5);
      expect(chunks[chunks.length - 1]).toBe('data: [DONE]\n\n');
    });

    it('should support abort signals gracefully', async () => {
      const controller = new AbortController();
      const generator = streamService.streamExplanation('Derive Offset', 'Testing', controller.signal);
      controller.abort();
      
      const firstVal = await generator.next();
      expect(firstVal.done).toBe(true);
    });
  });

  describe('Module 2 - Live Quiz Challenge', () => {
    it('should create multiplayer rooms with invite codes', async () => {
      const room = await quizService.createRoom('host_123', 'quiz_abc');
      expect(room.roomCode).toBeDefined();
      expect(room.roomCode.length).toBe(6);
    });

    it('should join students to room', async () => {
      const participant = await quizService.joinRoom('CODE66', 'stud_123');
      expect(participant.studentId).toBe('stud_123');
    });

    it('should submit answers and rank participants', async () => {
      const res = await quizService.submitAnswer('room_123', 'stud_1', true, 10);
      expect(res.score).toBeGreaterThan(0);
      expect(res.participants.length).toBe(2);
      expect(res.participants[0].rank).toBe(1);
    });
  });

  describe('Module 3 - Notifications System', () => {
    it('should dispatch notifications and enqueue delivery', async () => {
      const notif = await notificationService.sendNotification('stud_123', 'achievement', 'Badge Unlocked!', 'You unlocked Consistent Learner');
      expect(notif.notificationType).toBe('achievement');
      expect(mockQueue.send).toHaveBeenCalled();
    });
  });

  describe('Module 4 - Weekly Progress Digest', () => {
    it('should build report snap with weak chapters list', async () => {
      const report = await digestService.generateWeeklyReport('stud_123');
      expect(report.hoursStudied).toBe(12.5);
      expect(report.weakTopics).toContain('Mutual Exclusion');
    });
  });

  describe('Module 5 - Gamification Engine', () => {
    it('should award XP and trigger Scholar badges', async () => {
      const profile = await gamification.awardXp('stud_123', 600);
      expect(profile.xp).toBe(2100);
      expect(profile.level).toBe(3);
    });

    it('should record study streak updates', async () => {
      const profile = await gamification.recordDailyActivity('stud_123');
      expect(profile.currentStreak).toBe(3);
    });
  });

  describe('Module 7 - Teacher Dashboard Analytics', () => {
    it('should compile class averages and lists', async () => {
      const report = await teacherDashboard.compileClassAnalytics('teach_123', 'class_1');
      expect(report.averageAttendance).toBe(0.92);
      expect(report.weakConcepts).toContain('Thread Scheduling');
    });
  });

  describe('Module 9 - Queue Consumer Operations', () => {
    it('should process PROGRESS_DIGEST_QUEUE actions successfully', async () => {
      const mockMsg = {
        id: 'msg_digest',
        attempts: 1,
        body: {
          action: 'PROGRESS_DIGEST_QUEUE',
          studentId: 'stud_123',
        },
        ack: vi.fn(),
      };

      const mockBatch = {
        queue: 'padhaku-analytics-dev',
        messages: [mockMsg],
      };

      await QueueConsumer.consume(mockBatch as any, { DB: mockDb } as any, {} as any);
      expect(mockMsg.ack).toHaveBeenCalled();
    });

    it('should process LEADERBOARD_QUEUE actions', async () => {
      const mockMsg = {
        id: 'msg_leader',
        attempts: 1,
        body: {
          action: 'LEADERBOARD_QUEUE',
        },
        ack: vi.fn(),
      };

      const mockBatch = {
        queue: 'padhaku-analytics-dev',
        messages: [mockMsg],
      };

      await QueueConsumer.consume(mockBatch as any, { DB: mockDb } as any, {} as any);
      expect(mockMsg.ack).toHaveBeenCalled();
    });
  });
});
