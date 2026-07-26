// src/modules/intelligence/routes/intelligence.routes.ts
import { Hono } from 'hono';
import { authGuard } from '../../../auth/middleware/auth.middleware';
import type { CustomVariables, Env } from '../../../types/env.types';
import { IntelligenceController } from '../controllers/IntelligenceController';

const intelligenceRouter = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const ctrl = new IntelligenceController();

// Secure all intelligence endpoints by default
intelligenceRouter.use('*', authGuard);

// REST Routes
intelligenceRouter.post('/upload', ctrl.upload);
intelligenceRouter.get('/status/:id', ctrl.getStatus);
intelligenceRouter.get('/metadata/:id', ctrl.getMetadata);
intelligenceRouter.get('/quiz/:id', ctrl.getQuiz);
intelligenceRouter.get('/flashcards/:id', ctrl.getFlashcards);
intelligenceRouter.get('/notes/:id', ctrl.getNotes);
intelligenceRouter.get('/pyqs/:id', ctrl.getPyqs);
intelligenceRouter.post('/reprocess/:id', ctrl.reprocess);
intelligenceRouter.delete('/:id', ctrl.deleteJob);

export { intelligenceRouter };
