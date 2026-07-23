import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { AcademicRepository } from '../repositories/academic.repository';
import { ActivityRepository } from '../repositories/activity.repository';
import { PlannerRepository } from '../repositories/planner.repository';
import { StudentRepository } from '../repositories/student.repository';
import { DashboardService } from '../services/dashboard.service';
import { LibraryService } from '../services/library.service';

export class DashboardController {
  public getDashboard = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const studentRepo = new StudentRepository(c.env.DB);
    const academicRepo = new AcademicRepository(c.env.DB);
    const plannerRepo = new PlannerRepository(c.env.DB);
    const activityRepo = new ActivityRepository(c.env.DB);

    const service = new DashboardService(studentRepo, academicRepo, plannerRepo, activityRepo);
    const feed = await service.getDashboardFeed(principal.userId);
    return sendSuccess(c, { dashboard: feed }, 200);
  };

  public getLibrary = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const category = c.req.query('category');
    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new LibraryService(plannerRepo);
    const library = await service.getLibraryItems(principal.userId, category);
    return sendSuccess(c, library, 200);
  };

  public searchUniversal = async (c: Context): Promise<Response> => {
    const query = c.req.query('q') || '';
    const plannerRepo = new PlannerRepository(c.env.DB);
    const service = new LibraryService(plannerRepo);
    const results = await service.searchUniversal(query);
    return sendSuccess(c, results, 200);
  };

  public getActivityTimeline = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const activityRepo = new ActivityRepository(c.env.DB);
    const timeline = await activityRepo.getActivityTimeline(principal.userId);
    return sendSuccess(c, { timeline, total: timeline.length }, 200);
  };

  public getDownloads = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const activityRepo = new ActivityRepository(c.env.DB);
    const downloads = await activityRepo.getDownloadHistory(principal.userId);
    return sendSuccess(c, { downloads, total: downloads.length }, 200);
  };
}
