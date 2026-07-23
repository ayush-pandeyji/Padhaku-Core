import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { sendSuccess } from '../../utils/response.utils';
import { AssignmentRepository } from '../repositories/assignment.repository';
import { AssignmentService } from '../services/assignment.service';
import type { AssignmentStatus, AssignmentType } from '../types/assignment.types';

export class AssignmentController {
  private getService(c: Context): AssignmentService {
    const repo = new AssignmentRepository(c.env.DB);
    return new AssignmentService(repo);
  }

  public createAssignment = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = c.get('body');
    const service = this.getService(c);
    const assignment = await service.createAssignment({
      ...body,
      creatorId: principal?.userId,
    });
    return sendSuccess(c, { assignment }, 201);
  };

  public getAssignment = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const assignment = await service.getAssignmentById(id);
    return sendSuccess(c, { assignment }, 200);
  };

  public listAssignments = async (c: Context): Promise<Response> => {
    const subjectId = c.req.query('subjectId');
    const status = c.req.query('status') as AssignmentStatus | undefined;
    const assignmentType = c.req.query('assignmentType') as AssignmentType | undefined;

    const service = this.getService(c);
    const assignments = await service.listAssignments({ subjectId, status, assignmentType });
    return sendSuccess(c, { assignments, total: assignments.length }, 200);
  };

  public updateAssignment = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const body = c.get('body');
    const service = this.getService(c);
    const updated = await service.updateAssignment(id, body);
    return sendSuccess(c, { assignment: updated }, 200);
  };

  public deleteAssignment = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    await service.deleteAssignment(id);
    return sendSuccess(c, { message: `Assignment '${id}' deleted successfully.` }, 200);
  };

  public publishAssignment = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const published = await service.publishAssignment(id);
    return sendSuccess(c, { assignment: published }, 200);
  };
}
