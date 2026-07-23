import { NotFoundError, ValidationError } from '../../types/errors.types';
import type { AssignmentRepository } from '../repositories/assignment.repository';
import type { SubmissionRepository } from '../repositories/submission.repository';
import type { SubmissionEntity } from '../types/assignment.types';

export class SubmissionService {
  constructor(
    private submissionRepository: SubmissionRepository,
    private assignmentRepository: AssignmentRepository,
  ) {}

  public async saveDraft(input: {
    assignmentId: string;
    studentId: string;
    submissionText?: string | null;
    attachmentAssetId?: string | null;
  }): Promise<SubmissionEntity> {
    const assignment = await this.assignmentRepository.findAssignmentById(input.assignmentId);
    if (!assignment) {
      throw new NotFoundError(
        `Assignment '${input.assignmentId}' not found.`,
        'ASSIGNMENT_NOT_FOUND',
      );
    }

    return await this.submissionRepository.saveSubmission({
      assignmentId: input.assignmentId,
      studentId: input.studentId,
      status: 'draft',
      submissionText: input.submissionText,
      attachmentAssetId: input.attachmentAssetId,
    });
  }

  public async submitAssignment(input: {
    assignmentId: string;
    studentId: string;
    submissionText?: string | null;
    attachmentAssetId?: string | null;
    studentFeedback?: string | null;
  }): Promise<SubmissionEntity> {
    const assignment = await this.assignmentRepository.findAssignmentById(input.assignmentId);
    if (!assignment) {
      throw new NotFoundError(
        `Assignment '${input.assignmentId}' not found.`,
        'ASSIGNMENT_NOT_FOUND',
      );
    }

    if (assignment.status !== 'published') {
      throw new ValidationError(
        'Cannot submit to an unpublished or closed assignment.',
        undefined,
        'ASSIGNMENT_NOT_PUBLISHED',
      );
    }

    const now = new Date();
    const dueAt = new Date(assignment.dueAt);
    const isPastDue = now > dueAt;

    if (isPastDue && !assignment.allowLateSubmission) {
      throw new ValidationError(
        `The deadline for this assignment passed on ${assignment.dueAt}. Late submissions are not permitted.`,
        undefined,
        'DEADLINE_EXPIRED',
      );
    }

    return await this.submissionRepository.saveSubmission({
      assignmentId: input.assignmentId,
      studentId: input.studentId,
      status: 'submitted',
      submissionText: input.submissionText,
      attachmentAssetId: input.attachmentAssetId,
      submittedAt: now.toISOString(),
      isLate: isPastDue,
      studentFeedback: input.studentFeedback,
    });
  }

  public async getSubmissionsForAssignment(assignmentId: string): Promise<SubmissionEntity[]> {
    await this.assignmentRepository.findAssignmentById(assignmentId); // Ensure existence
    return await this.submissionRepository.findSubmissionsByAssignmentId(assignmentId);
  }

  public async getStudentSubmission(
    assignmentId: string,
    studentId: string,
  ): Promise<SubmissionEntity> {
    const sub = await this.submissionRepository.findSubmissionByAssignmentAndStudent(
      assignmentId,
      studentId,
    );
    if (!sub) {
      throw new NotFoundError('No submission found for this assignment.', 'SUBMISSION_NOT_FOUND');
    }
    return sub;
  }
}
