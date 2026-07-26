// src/modules/realtime/controllers/RealtimeController.ts

import type { Context } from 'hono';
import type { StreamingService } from '../services/StreamingService';
import type { LiveQuizService } from '../services/LiveQuizService';
import type { RealtimeNotificationService } from '../services/RealtimeNotificationService';
import type { WeeklyDigestService } from '../services/WeeklyDigestService';
import type { GamificationService } from '../services/GamificationService';
import type { TeacherDashboardService } from '../services/TeacherDashboardService';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';

export class RealtimeController {
  constructor(
    private readonly streamService: StreamingService,
    private readonly quizService: LiveQuizService,
    private readonly notificationService: RealtimeNotificationService,
    private readonly digestService: WeeklyDigestService,
    private readonly gamification: GamificationService,
    private readonly teacherDashboard: TeacherDashboardService,
    private readonly repository: RealtimeRepository,
  ) {}

  /**
   * Helper that turns an async generator into an SSE HTTP response stream.
   */
  private sseResponse(generator: AsyncGenerator<string, void, unknown>, signal?: AbortSignal): Response {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    // Consume generator asynchronously
    (async () => {
      try {
        for await (const chunk of generator) {
          if (signal?.aborted) break;
          await writer.write(encoder.encode(chunk));
        }
      } catch (err) {
        await writer.write(encoder.encode(`data: ${JSON.stringify({ error: (err as Error).message })}\n\n`));
      } finally {
        await writer.close();
      }
    })();

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  }

  // --- Real-Time Streaming ---

  async streamChat(c: Context): Promise<Response> {
    const body = await c.req.json();
    const signal = c.req.raw.signal;
    const generator = this.streamService.streamExplanation(body.message || body.query, 'Chat Context', signal);
    return this.sseResponse(generator, signal);
  }

  async streamTutor(c: Context): Promise<Response> {
    const body = await c.req.json();
    const signal = c.req.raw.signal;
    const generator = this.streamService.streamExplanation(body.query, `Tutor Context: Subject=${body.subject || 'General'}`, signal);
    return this.sseResponse(generator, signal);
  }

  async streamExplain(c: Context): Promise<Response> {
    const body = await c.req.json();
    const signal = c.req.raw.signal;
    const generator = this.streamService.streamExplanation(body.query, 'Explain Context', signal);
    return this.sseResponse(generator, signal);
  }

  async streamSolve(c: Context): Promise<Response> {
    const body = await c.req.json();
    const signal = c.req.raw.signal;
    const generator = this.streamService.streamExplanation(body.query, 'Solve Formula Context', signal);
    return this.sseResponse(generator, signal);
  }

  // --- Multiplayer Quiz ---

  async createRoom(c: Context): Promise<Response> {
    const body = await c.req.json();
    const room = await this.quizService.createRoom(body.hostId || 'host_123', body.quizId);
    return c.json({ room });
  }

  async joinRoom(c: Context): Promise<Response> {
    const body = await c.req.json();
    if (!body.roomCode || !body.studentId) {
      return c.json({ error: 'Missing roomCode or studentId' }, 400);
    }
    const participant = await this.quizService.joinRoom(body.roomCode, body.studentId);
    return c.json({ participant });
  }

  async submitRoomAnswer(c: Context): Promise<Response> {
    const body = await c.req.json();
    const result = await this.quizService.submitAnswer(
      body.roomId,
      body.studentId,
      body.isCorrect,
      body.timeTakenSeconds,
    );
    return c.json(result);
  }

  // --- Gamification ---

  async recordDailyActivity(c: Context): Promise<Response> {
    const body = await c.req.json();
    const profile = await this.gamification.recordDailyActivity(body.studentId || 'stud_123');
    return c.json({ profile });
  }

  // --- Student Dashboard ---

  async getDashboard(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'stud_123';
    const profile = await this.repository.getGamificationProfile(studentId);
    const notifications = await this.repository.getNotifications(studentId);

    return c.json({
      schedule: ['OS Lecture at 9:00 AM', 'Quiz assignment deadline at 11:59 PM'],
      gamificationProfile: profile || { xp: 0, coins: 0, level: 1, currentStreak: 0 },
      recentNotifications: notifications,
    });
  }

  // --- Teacher Dashboard ---

  async compileClassAnalytics(c: Context): Promise<Response> {
    const teacherId = c.req.query('teacherId') || 'teach_123';
    const classId = c.req.query('classId') || 'class_1';

    const analytics = await this.teacherDashboard.compileClassAnalytics(teacherId, classId);
    return c.json({ analytics });
  }
}
