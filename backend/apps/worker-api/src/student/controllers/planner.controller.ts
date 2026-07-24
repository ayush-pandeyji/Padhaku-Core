import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { PlannerRepository } from '../repositories/planner.repository';
import { StudentRepository } from '../repositories/student.repository';
import { AIAssistantService } from '../services/ai-assistant.service';
import { CertificateService } from '../services/certificate.service';
import { GamificationService } from '../services/gamification.service';
import { PlannerService } from '../services/planner.service';

export class PlannerController {
  public createGoal = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new PlannerService(plannerRepo);
    const goal = await service.createGoal({
      studentId: principal.userId,
      ...body,
    });
    return sendSuccess(c, { goal }, 201);
  };

  public getGoals = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const planType = c.req.query('planType');
    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new PlannerService(plannerRepo);
    const goals = await service.getGoals(principal.userId, planType);
    return sendSuccess(c, { goals, total: goals.length }, 200);
  };

  public getCalendar = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new PlannerService(plannerRepo);
    const events = await service.getCalendarEvents(principal.userId);
    return sendSuccess(c, { events, total: events.length }, 200);
  };

  public toggleBookmark = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new PlannerService(plannerRepo);
    const result = await service.toggleBookmark(
      principal.userId,
      body.resourceType,
      body.resourceId,
    );
    return sendSuccess(c, result, 200);
  };

  public getBookmarks = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const resourceType = c.req.query('resourceType');
    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new PlannerService(plannerRepo);
    const bookmarks = await service.listBookmarks(principal.userId, resourceType);
    return sendSuccess(c, { bookmarks, total: bookmarks.length }, 200);
  };

  public getGamification = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const studentRepo = new StudentRepository(c.env.DB);
    const service = new GamificationService(studentRepo);
    const state = await service.getGamificationState(principal.userId);
    return sendSuccess(c, { gamification: state }, 200);
  };

  public getCertificates = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new CertificateService(plannerRepo);
    const certificates = await service.getCertificates(principal.userId);
    return sendSuccess(c, { certificates, total: certificates.length }, 200);
  };

  public askAIDoubt = async (c: Context): Promise<Response> => {
    const body = c.get('body');
    const service = new AIAssistantService(c.env);
    const result = await service.askDoubt(body);
    return sendSuccess(c, { result }, 200);
  };
}
