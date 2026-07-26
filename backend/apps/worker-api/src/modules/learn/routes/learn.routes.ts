// src/modules/learn/routes/learn.routes.ts

import { Hono } from 'hono';
import { LearnController } from '../controllers/LearnController';
import { AiTutorService } from '../services/AiTutorService';
import { DoubtSolverService } from '../services/DoubtSolverService';
import { StudentMemoryService } from '../services/StudentMemoryService';
import { StudyPlannerService } from '../services/StudyPlannerService';
import { LearningGapEngine } from '../services/LearningGapEngine';
import { RecommendationEngine } from '../services/RecommendationEngine';
import { RevisionAssistant } from '../services/RevisionAssistant';
import { PerformanceAnalyzer } from '../services/PerformanceAnalyzer';
import { LearnRepository } from '../repositories/LearnRepository';
import { CompetitiveRepository } from '../../competitive/repositories/CompetitiveRepository';
import { Logger } from '../../../lib/logger/logger.service';

const router = new Hono();

// Helper to lazy-init controller using D1 binding from context
const getController = (c: any) => {
  const db = c.env.DB;
  const cache = c.env.CONTENT_CACHE || c.env.KV;
  
  const repo = new LearnRepository(Logger, db);
  const competitiveRepo = new CompetitiveRepository(Logger, db);

  const memoryService = new StudentMemoryService(Logger, repo, cache);
  const tutorService = new AiTutorService(Logger, memoryService);
  const doubtService = new DoubtSolverService(Logger, repo, competitiveRepo);
  const plannerService = new StudyPlannerService(Logger, repo);
  const gapEngine = new LearningGapEngine(Logger, repo);
  const recEngine = new RecommendationEngine(Logger, repo);
  const revAssistant = new RevisionAssistant(Logger, repo);
  const analyzer = new PerformanceAnalyzer(Logger, repo);

  return new LearnController(
    tutorService,
    doubtService,
    memoryService,
    plannerService,
    gapEngine,
    recEngine,
    revAssistant,
    analyzer,
    repo,
  );
};

// Conversational AI Chat & Tutor
router.post('/chat', async (c) => getController(c).chat(c));
router.post('/tutor', async (c) => getController(c).tutor(c));
router.post('/doubt', async (c) => getController(c).doubt(c));
router.post('/explain', async (c) => getController(c).explain(c));
router.post('/solve', async (c) => getController(c).solve(c));

// Personalized Study Planner
router.post('/study-plan', async (c) => getController(c).createStudyPlan(c));

// AI Recommendations
router.get('/recommendations', async (c) => getController(c).getRecommendations(c));

// Memory & Gaps Analytics
router.get('/memory', async (c) => getController(c).getMemory(c));
router.get('/progress', async (c) => getController(c).getProgress(c));
router.get('/mastery', async (c) => getController(c).getMastery(c));
router.get('/revision', async (c) => getController(c).getRevision(c));
router.get('/history', async (c) => getController(c).getHistory(c));

// Feedback & Management
router.post('/feedback', async (c) => getController(c).feedback(c));
router.post('/reset-memory', async (c) => getController(c).resetMemory(c));
router.post('/session', async (c) => getController(c).session(c));

export { router as learnRouter };
export default router;
