import { NotFoundError, ValidationError } from '../../types/errors.types';
import type { AssignmentRepository } from '../repositories/assignment.repository';
import type { SubmissionRepository } from '../repositories/submission.repository';
import type { SubmissionEntity } from '../types/assignment.types';

export class EvaluationService {
  constructor(
    private submissionRepository: SubmissionRepository,
    private assignmentRepository: AssignmentRepository,
  ) {}

  /**
   * Evaluates a student assignment submission with teacher feedback and optional rubric points.
   */
  public async evaluateSubmission(input: {
    submissionId: string;
    evaluatorId: string;
    score: number;
    teacherFeedback?: string | null;
    rubricScores?: Array<{ rubricId: string; pointsAwarded: number; comments?: string }>;
  }): Promise<SubmissionEntity> {
    const submission = await this.submissionRepository.findSubmissionById(input.submissionId);
    if (!submission) {
      throw new NotFoundError(
        `Submission '${input.submissionId}' not found.`,
        'SUBMISSION_NOT_FOUND',
      );
    }

    const assignment = await this.assignmentRepository.findAssignmentById(submission.assignmentId);
    if (!assignment) {
      throw new NotFoundError(
        `Assignment '${submission.assignmentId}' not found.`,
        'ASSIGNMENT_NOT_FOUND',
      );
    }

    if (input.score < 0 || input.score > assignment.maxMarks) {
      throw new ValidationError(
        `Score (${input.score}) must be between 0 and maximum marks (${assignment.maxMarks}).`,
        undefined,
        'INVALID_SCORE_RANGE',
      );
    }

    let finalScore = input.score;

    // Apply late submission penalty if applicable
    if (submission.isLate && assignment.latePenaltyPercentage > 0) {
      const penaltyAmount = Math.round((input.score * assignment.latePenaltyPercentage) / 100);
      finalScore = Math.max(0, input.score - penaltyAmount);
    }

    return await this.submissionRepository.evaluateSubmission({
      submissionId: input.submissionId,
      score: finalScore,
      teacherFeedback: input.teacherFeedback,
      evaluatorId: input.evaluatorId,
      rubricScores: input.rubricScores,
    });
  }
}
