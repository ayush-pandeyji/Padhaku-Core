import { describe, expect, it } from 'vitest';
import type { AssignmentRepository } from '../../../src/assignment/repositories/assignment.repository';
import type { SubmissionRepository } from '../../../src/assignment/repositories/submission.repository';
import { EvaluationService } from '../../../src/assignment/services/evaluation.service';
import type {
  AssignmentEntity,
  SubmissionEntity,
} from '../../../src/assignment/types/assignment.types';

describe('EvaluationService (Rubrics & Late Penalty)', () => {
  const mockAssignment: AssignmentEntity = {
    id: 'asgn-200',
    title: 'Operating Systems Assignment',
    assignmentType: 'subjective',
    maxMarks: 100,
    passMarks: 40,
    dueAt: 'now',
    availableFrom: 'now',
    allowLateSubmission: true,
    latePenaltyPercentage: 10, // 10% penalty for late work
    status: 'published',
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockLateSubmission: SubmissionEntity = {
    id: 'sub-200',
    assignmentId: 'asgn-200',
    studentId: 'usr-student',
    status: 'submitted',
    submissionText: 'OS Process Management Answer',
    isLate: true,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockSubRepo = {
    findSubmissionById: async (id: string) => (id === 'sub-200' ? mockLateSubmission : null),
    evaluateSubmission: async (data: { score: number; teacherFeedback?: string }) => ({
      ...mockLateSubmission,
      status: 'graded' as const,
      score: data.score,
      teacherFeedback: data.teacherFeedback || null,
    }),
  } as unknown as SubmissionRepository;

  const mockAsgnRepo = {
    findAssignmentById: async (id: string) => (id === 'asgn-200' ? mockAssignment : null),
  } as unknown as AssignmentRepository;

  const service = new EvaluationService(mockSubRepo, mockAsgnRepo);

  it('should evaluate submission and apply 10% late penalty deduction', async () => {
    // Teacher inputs raw score of 80 marks out of 100
    // With 10% late penalty deduction: 80 - 8 = 72
    const graded = await service.evaluateSubmission({
      submissionId: 'sub-200',
      evaluatorId: 'usr-teacher',
      score: 80,
      teacherFeedback: 'Great explanation of process synchronization!',
    });

    expect(graded.status).toBe('graded');
    expect(graded.score).toBe(72);
    expect(graded.teacherFeedback).toContain('Great explanation');
  });
});
