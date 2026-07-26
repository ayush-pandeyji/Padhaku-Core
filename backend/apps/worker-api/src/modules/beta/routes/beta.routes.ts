// src/modules/beta/routes/beta.routes.ts
import { Hono } from 'hono';
import { sendSuccess } from '../../../utils/response.utils';
import { FeedbackService, BetaFeedbackPayload } from '../FeedbackService';

const betaRoutes = new Hono();

// Submit bug/feature review feedback
betaRoutes.post('/feedback', async (c) => {
  const payload = (await c.req.json()) as BetaFeedbackPayload;
  const result = await FeedbackService.submitFeedback(payload);
  return sendSuccess(c, result, 201);
});

// Retrieve active beta feature flags
betaRoutes.get('/features', (c) => {
  const flags = {
    enableAiTutor: true,
    enableVisualPlanner: false,
    enableCollaborativeFiltering: false,
    betaReleaseVersion: '0.9.0',
  };
  return sendSuccess(c, { flags }, 200);
});

export { betaRoutes };
