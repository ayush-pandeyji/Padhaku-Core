import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { AssignmentRepository } from '../repositories/assignment.repository';
import { SubmissionRepository } from '../repositories/submission.repository';
import { EvaluationService } from '../services/evaluation.service';
import { SubmissionService } from '../services/submission.service';

export class SubmissionController {
  private getServices(c: Context): {
    submissionService: SubmissionService;
    evaluationService: EvaluationService;
  } {
    const asgnRepo = new AssignmentRepository(c.env.DB);
    const subRepo = new SubmissionRepository(c.env.DB);
    const submissionService = new SubmissionService(subRepo, asgnRepo);
    const evaluationService = new EvaluationService(subRepo, asgnRepo);
    return { submissionService, evaluationService };
  }

  public submitAssignment = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required to submit assignment.');

    const assignmentId = c.req.param('id') || '';
    const body = c.get('body');
    const { submissionService } = this.getServices(c);

    const submission = await submissionService.submitAssignment({
      assignmentId,
      studentId: principal.userId,
      ...body,
    });
    return sendSuccess(c, { submission }, 201);
  };

  public listSubmissions = async (c: Context): Promise<Response> => {
    const assignmentId = c.req.param('id') || '';
    const { submissionService } = this.getServices(c);
    const submissions = await submissionService.getSubmissionsForAssignment(assignmentId);
    return sendSuccess(c, { submissions, total: submissions.length }, 200);
  };

  public evaluateSubmission = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal)
      throw new AuthenticationError('Authentication required to evaluate submission.');

    const body = c.get('body');
    const { evaluationService } = this.getServices(c);

    const graded = await evaluationService.evaluateSubmission({
      ...body,
      evaluatorId: principal.userId,
    });
    return sendSuccess(c, { submission: graded }, 200);
  };

  public getResults = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal)
      throw new AuthenticationError('Authentication required to view assignment results.');

    const assignmentId = c.req.param('id') || '';
    const { submissionService } = this.getServices(c);
    const submission = await submissionService.getStudentSubmission(assignmentId, principal.userId);
    return sendSuccess(c, { result: submission }, 200);
  };
}
