// src/modules/realtime/routes/realtime.routes.ts

import { Hono } from 'hono';
import { RealtimeController } from '../controllers/RealtimeController';
import { StreamingService } from '../services/StreamingService';
import { LiveQuizService } from '../services/LiveQuizService';
import { RealtimeNotificationService } from '../services/RealtimeNotificationService';
import { WeeklyDigestService } from '../services/WeeklyDigestService';
import { GamificationService } from '../services/GamificationService';
import { TeacherDashboardService } from '../services/TeacherDashboardService';
import { EmailService } from '../services/EmailService';
import { EngagementAnalytics } from '../services/EngagementAnalytics';
import { HealthMonitor } from '../services/HealthMonitor';
import { RealtimeRepository } from '../repositories/RealtimeRepository';
import { securityHeadersMiddleware } from '../services/HardeningMiddleware';
import { Logger } from '../../../lib/logger/logger.service';

const router = new Hono();

// Apply security hardening headers globally on this router
router.use('*', securityHeadersMiddleware);

// Helper to lazy-init controller using D1 binding from context
const getController = (c: any) => {
  const db = c.env.DB;
  const notifQueue = c.env.NOTIFICATIONS_QUEUE || c.env.AI_GENERATION_QUEUE;
  
  const repo = new RealtimeRepository(Logger, db);
  const streamService = new StreamingService(Logger, repo);
  const quizService = new LiveQuizService(Logger, repo);
  const notifService = new RealtimeNotificationService(Logger, repo, notifQueue);
  const digestService = new WeeklyDigestService(Logger, repo);
  const gamification = new GamificationService(Logger, repo);
  const teacherDashboard = new TeacherDashboardService(Logger, repo);
  const emailService = new EmailService(Logger, repo, notifQueue);
  const analytics = new EngagementAnalytics(Logger, repo);
  const health = new HealthMonitor(Logger, repo);

  return new RealtimeController(
    streamService,
    quizService,
    notifService,
    digestService,
    gamification,
    teacherDashboard,
    emailService,
    analytics,
    health,
    repo,
  );
};

// Streaming AI Responses
router.post('/chat/stream', async (c) => getController(c).streamChat(c));
router.post('/tutor/stream', async (c) => getController(c).streamTutor(c));
router.post('/explain/stream', async (c) => getController(c).streamExplain(c));
router.post('/solve/stream', async (c) => getController(c).streamSolve(c));

// Preferences
router.post('/preferences', async (c) => getController(c).updateNotificationPreferences(c));
router.get('/preferences', async (c) => getController(c).getNotificationPreferences(c));

// Email send
router.post('/email/send', async (c) => getController(c).sendEmail(c));

// Health Checks
router.get('/health', async (c) => getController(c).checkHealth(c));
router.get('/health/liveness', async (c) => getController(c).liveness(c));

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
