// src/student/controllers/project.controller.ts
import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError, NotFoundError, ValidationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { ProjectRepository } from '../repositories/project.repository';

export class ProjectController {
  /**
   * GET /v1/student/projects
   * List approved projects (public) or all projects (admin)
   */
  public listProjects = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const isAdmin = principal?.roles?.includes('admin') ?? false;

    // If admin=true query param is set AND user is admin, return all statuses
    const adminMode = c.req.query('admin') === 'true' && isAdmin;
    const userId = c.req.query('userId');

    const repo = new ProjectRepository(c.env.DB);
    const projects = await repo.listProjects({
      status: adminMode ? undefined : 'approved',
      userId: userId || undefined,
      limit: 100,
      offset: 0,
    });

    return sendSuccess(c, { projects, total: projects.length }, 200);
  };

  /**
   * POST /v1/student/projects
   * Submit a new project (authenticated students)
   */
  public createProject = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body') as Record<string, unknown>;

    if (!body.title || typeof body.title !== 'string') {
      throw new ValidationError('Project title is required.');
    }
    if (!body.department || typeof body.department !== 'string') {
      throw new ValidationError('Department is required.');
    }

    const techStack = (() => {
      if (Array.isArray(body.tech)) return body.tech as string[];
      if (typeof body.tech === 'string') return [body.tech];
      if (Array.isArray(body.techStack)) return body.techStack as string[];
      return [];
    })();

    const repo = new ProjectRepository(c.env.DB);
    const project = await repo.createProject({
      userId: principal.userId,
      title: body.title as string,
      description: (body.desc as string | undefined) || (body.description as string | undefined),
      department: body.department as string,
      githubUrl: (body.github as string | undefined) || (body.githubUrl as string | undefined),
      liveUrl: body.liveUrl as string | undefined,
      techStack,
    });

    return sendSuccess(c, { project }, 201);
  };

  /**
   * POST /v1/student/projects/:id/upvote
   * Toggle upvote on a project (authenticated)
   */
  public upvoteProject = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const projectId = c.req.param('id');
    if (!projectId) throw new ValidationError('Project ID is required.');

    const repo = new ProjectRepository(c.env.DB);

    const project = await repo.getProjectById(projectId);
    if (!project) throw new NotFoundError(`Project '${projectId}' not found.`);

    const result = await repo.toggleUpvote(projectId, principal.userId);
    return sendSuccess(c, result, 200);
  };

  /**
   * PATCH /v1/student/projects/:id/status
   * Approve or reject a project (admin only)
   */
  public updateStatus = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');
    if (!principal.roles?.includes('admin')) {
      throw new AuthenticationError('Only admins can review projects.');
    }

    const projectId = c.req.param('id');
    if (!projectId) throw new ValidationError('Project ID is required.');

    const body = c.get('body') as Record<string, unknown>;
    const status = body.status as string;

    if (status !== 'approved' && status !== 'rejected') {
      throw new ValidationError('Status must be "approved" or "rejected".');
    }

    const repo = new ProjectRepository(c.env.DB);
    const project = await repo.getProjectById(projectId);
    if (!project) throw new NotFoundError(`Project '${projectId}' not found.`);

    const updated = await repo.updateProjectStatus(
      projectId,
      status,
      principal.userId,
      body.rejectionReason as string | undefined,
    );

    return sendSuccess(c, { project: updated }, 200);
  };
}

