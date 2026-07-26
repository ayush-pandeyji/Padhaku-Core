// src/modules/recommendation/routes/recommendation.routes.ts
import { Hono } from 'hono';
import { sendSuccess } from '../../../utils/response.utils';
import { StudyPlanner } from '../StudyPlanner';
import { ServiceFactory } from '../../../lib/service-factory';
import type { StudentProfile } from '../types/recommendation.types';

const recommendationRoutes = new Hono();

// Generate student personalized recommendations
recommendationRoutes.post('/student', async (c) => {
  const profile = (await c.req.json()) as StudentProfile;
  const service = ServiceFactory.getRecommendationService(c.env);
  const recs = await service.getStudentRecommendations(profile);
  return sendSuccess(c, { recommendations: recs }, 200);
});

// Generate study plans
recommendationRoutes.post('/planner', async (c) => {
  const body = (await c.req.json()) as { profile: StudentProfile; planType: string };
  const plan = StudyPlanner.generatePlan(body.profile, body.planType as any);
  return sendSuccess(c, { plan }, 200);
});

// Retrieve Admin/Teacher reports stubs
recommendationRoutes.get('/admin', async (c) => {
  const service = ServiceFactory.getRecommendationService(c.env);
  const recs = await service.getAdminRecommendations();
  return sendSuccess(c, { recommendations: recs }, 200);
});

export { recommendationRoutes };
