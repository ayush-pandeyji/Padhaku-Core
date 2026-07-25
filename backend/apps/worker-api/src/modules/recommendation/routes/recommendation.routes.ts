// src/modules/recommendation/routes/recommendation.routes.ts
import { Hono } from 'hono';
import { sendSuccess } from '../../../utils/response.utils';
import { RecommendationEngine } from '../RecommendationEngine';
import { StudyPlanner } from '../StudyPlanner';
import { IRecommendationService } from '../services/IRecommendationService';
import { RemoteRecommendationServiceAdapter } from '../adapters/RemoteRecommendationServiceAdapter';
import type { StudentProfile } from '../types/recommendation.types';

const recommendationRoutes = new Hono();

const getRecommendationService = (c: any): IRecommendationService => {
  if (c.env?.RECOMMENDATION_SERVICE) {
    return new RemoteRecommendationServiceAdapter(c.env.RECOMMENDATION_SERVICE);
  }
  return new RecommendationEngine(c.env);
};

// Generate student personalized recommendations
recommendationRoutes.post('/student', async (c) => {
  const profile = await c.req.json() as StudentProfile;
  const service = getRecommendationService(c);
  const recs = await service.getStudentRecommendations(profile);
  return sendSuccess(c, { recommendations: recs }, 200);
});

// Generate study plans
recommendationRoutes.post('/planner', async (c) => {
  const body = await c.req.json() as { profile: StudentProfile; planType: string };
  const plan = StudyPlanner.generatePlan(body.profile, body.planType as any);
  return sendSuccess(c, { plan }, 200);
});

// Retrieve Admin/Teacher reports stubs
recommendationRoutes.get('/admin', async (c) => {
  const service = getRecommendationService(c);
  const recs = await service.getAdminRecommendations();
  return sendSuccess(c, { recommendations: recs }, 200);
});

export { recommendationRoutes };
