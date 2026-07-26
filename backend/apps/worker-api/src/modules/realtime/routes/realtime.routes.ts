// src/modules/realtime/routes/realtime.routes.ts

import { Hono } from 'hono';
import { RealtimeController } from '../controllers/RealtimeController';
import { StreamingService } from '../services/StreamingService';
import { LiveQuizService } from '../services/LiveQuizService';
import { RealtimeNotificationService } from '../services/RealtimeNotificationService';
import { WeeklyDigestService } from '../services/WeeklyDigestService';
import { GamificationService } from '../services/GamificationService';
import { TeacherDashboardService } from '../services/TeacherDashboardService';
import { RealtimeRepository } from '../repositories/RealtimeRepository';
import { Logger } from '../../../lib/logger/logger.service';

const router = new Hono();

// Helper to lazy-init controller using D1 binding from context
const getController = (c: any) => {
  const db = c.env.DB;
  const notifQueue = c.env.NOTIFICATIONS_QUEUE || c.env.AI_GENERATION_QUEUE;
  
  const repo = new RealtimeRepository(Logger, db);
  const streamService = new StreamingService(Logger);
  const quizService = new LiveQuizService(Logger, repo);
  const notifService = new RealtimeNotificationService(Logger, repo, notifQueue);
  const digestService = new WeeklyDigestService(Logger, repo);
  const gamification = new GamificationService(Logger, repo);
  const teacherDashboard = new TeacherDashboardService(Logger, repo);

  return new RealtimeController(
    streamService,
    quizService,
    notifService,
    digestService,
    gamification,
    teacherDashboard,
    repo,
  );
};

// Streaming AI Responses
router.post('/chat/stream', async (c) => getController(c).streamChat(c));
router.post('/tutor/stream', async (c) => getController(c).streamTutor(c));
router.post('/explain/stream', async (c) => getController(c).streamExplain(c));
router.post('/solve/stream', async (c) => getController(c).streamSolve(c));

// Live Quiz multiplayer
router.post('/room/create', async (c) => getController(c).createRoom(c));
router.post('/room/join', async (c) => getController(c).joinRoom(c));
router.post('/room/submit', async (c) => getController(c).submitRoomAnswer(c));

// Streak & Gamification
router.post('/streak/daily', async (c) => getController(c).recordDailyActivity(c));

// Student & Teacher Dashboards
router.get('/dashboard', async (c) => getController(c).getDashboard(c));
router.get('/teacher/class', async (c) => getController(c).compileClassAnalytics(c));

export { router as realtimeRouter };
export default router;
