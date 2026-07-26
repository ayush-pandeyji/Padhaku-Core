// src/modules/competitive/routes/competitive.routes.ts

import { Hono } from 'hono';
import { CompetitiveController } from '../controllers/CompetitiveController';
import { CompetitivePyqEngine } from '../services/CompetitivePyqEngine';
import { CompetitiveQuizEngine } from '../services/CompetitiveQuizEngine';
import { KnowledgeGraphService } from '../services/KnowledgeGraphService';
import { AdaptiveQuizService } from '../services/AdaptiveQuizService';
import { RevisionEngine } from '../services/RevisionEngine';
import { CompetitiveRepository } from '../repositories/CompetitiveRepository';
import { Logger } from '../../../lib/logger/logger.service';

const router = new Hono();

// Helper to lazy-init controller using D1 binding from context
const getController = (c: any) => {
  const db = c.env.DB;
  const repo = new CompetitiveRepository(Logger, db);
  const pyqEngine = new CompetitivePyqEngine(Logger, repo);
  const quizEngine = new CompetitiveQuizEngine(Logger, repo, db);
  const graphService = new KnowledgeGraphService(Logger, repo);
  const adaptiveService = new AdaptiveQuizService(Logger, repo);
  const revEngine = new RevisionEngine(Logger, repo, quizEngine);

  return new CompetitiveController(
    pyqEngine,
    quizEngine,
    graphService,
    adaptiveService,
    revEngine,
    repo,
    db,
  );
};

// PYQ & Paper Extraction
router.post('/upload-paper', async (c) => {
  const controller = getController(c);
  return controller.uploadPaper(c);
});

router.get('/question/:id', async (c) => {
  const controller = getController(c);
  return controller.getQuestion(c);
});

router.get('/questions', async (c) => {
  const controller = getController(c);
  return controller.getQuestions(c);
});

router.get('/predict', async (c) => {
  const controller = getController(c);
  return controller.predict(c);
});

// Quiz Operations
router.post('/quiz/generate', async (c) => {
  const controller = getController(c);
  return controller.generateQuiz(c);
});

router.post('/quiz/start', async (c) => {
  const controller = getController(c);
  return controller.startQuiz(c);
});

router.post('/quiz/submit', async (c) => {
  const controller = getController(c);
  return controller.submitQuiz(c);
});

router.get('/quiz/result', async (c) => {
  const controller = getController(c);
  return controller.getQuizResult(c);
});

router.get('/quiz/analytics', async (c) => {
  const controller = getController(c);
  return controller.getQuizAnalytics(c);
});

// Analytics & Trends
router.get('/pyq/repeated', async (c) => {
  const controller = getController(c);
  return controller.getRepeatedQuestions(c);
});

router.get('/pyq/trends', async (c) => {
  const controller = getController(c);
  return controller.getTrends(c);
});

router.get('/pyq/frequency', async (c) => {
  const controller = getController(c);
  return controller.getFrequency(c);
});

router.get('/pyq/prediction', async (c) => {
  const controller = getController(c);
  return controller.getPredictions(c);
});

// Revision Engine
router.post('/revision/generate', async (c) => {
  const controller = getController(c);
  return controller.generateRevisionQuiz(c);
});

router.post('/mock/create', async (c) => {
  const controller = getController(c);
  return controller.createMock(c);
});

// Dashboard & Stats
router.get('/dashboard', async (c) => {
  const controller = getController(c);
  return controller.getDashboard(c);
});

router.get('/history', async (c) => {
  const controller = getController(c);
  return controller.getHistory(c);
});

export { router as competitiveRouter };
export default router;
