// src/modules/ai/routes/AiRoutes.ts
import { Hono } from 'hono';
import { authGuard } from '../../../auth/middleware/auth.middleware';
import type { CustomVariables, Env } from '../../../types/env.types';
import { AiController } from '../controllers/AiController';

const aiRouter = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const ctrl = new AiController();

// Secure all AI endpoints using authGuard
aiRouter.use('*', authGuard);

// Sprint 3: Notes Generation
aiRouter.post('/notes/generate', ctrl.generateNotes);

// Sprint 4: PYQ Intelligence
aiRouter.post('/pyq/analyse', ctrl.analysePyq);

// Sprint 5: Quiz & Assessment
aiRouter.post('/quiz/generate', ctrl.generateQuiz);

// Sprint 6: Social Media Post
aiRouter.post('/social/generate', ctrl.generateSocialPost);

// Sprint 7: PDF Intelligence
aiRouter.post('/pdf/process', ctrl.processPdf);

// Sprint 8: Current Affairs digest
aiRouter.post('/current-affairs/digest', ctrl.generateCurrentAffairsDigest);

// Sprint 9: Realtime AI Tutor Chat / Doubt Solver Streaming
aiRouter.post('/chat', ctrl.streamChat);

export { aiRouter };
export function createAiRoutes() {
  return aiRouter;
}
