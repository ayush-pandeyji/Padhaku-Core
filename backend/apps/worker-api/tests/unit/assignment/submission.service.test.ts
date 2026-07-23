import { describe, expect, it } from 'vitest';
import type { AssignmentRepository } from '../../../src/assignment/repositories/assignment.repository';
import type { SubmissionRepository } from '../../../src/assignment/repositories/submission.repository';
import { SubmissionService } from '../../../src/assignment/services/submission.service';
import type {
  AssignmentEntity,
  SubmissionEntity,
} from '../../../src/assignment/types/assignment.types';
import { ValidationError } from '../../../src/types/errors.types';

describe('SubmissionService (Deadline & Late Policy)', () => {
  const futureDue = new Date(Date.now() + 86400000).toISOString(); // +1 day
  const pastDue = new Date(Date.now() - 86400000).toISOString(); // -1 day

  const mockAssignmentFuture: AssignmentEntity = {
    id: 'asgn-100',
    title: 'DBMS Assignment 1',
    assignmentType: 'mixed',
    maxMarks: 100,
    passMarks: 40,
    dueAt: futureDue,
    availableFrom: 'now',
    allowLateSubmission: true,
    latePenaltyPercentage: 10,
    status: 'published',
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockAssignmentPastStrict: AssignmentEntity = {
    ...mockAssignmentFuture,
    id: 'asgn-101',
    dueAt: pastDue,
    allowLateSubmission: false,
  };

  const mockAssignmentPastFlexible: AssignmentEntity = {
    ...mockAssignmentFuture,
    id: 'asgn-102',
    dueAt: pastDue,
    allowLateSubmission: true,
  };

  const mockSubmission: SubmissionEntity = {
    id: 'sub-1',
    assignmentId: 'asgn-100',
    studentId: 'usr-student',
    status: 'submitted',
    submissionText: 'DBMS Answer Text',
    isLate: false,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockSubRepo = {
    saveSubmission: async (data: Partial<SubmissionEntity>) => ({
      ...mockSubmission,
      ...data,
    }),
    findSubmissionByAssignmentAndStudent: async () => mockSubmission,
    findSubmissionsByAssignmentId: async () => [mockSubmission],
  } as unknown as SubmissionRepository;

  const mockAsgnRepo = {
    findAssignmentById: async (id: string) => {
      if (id === 'asgn-100') return mockAssignmentFuture;
      if (id === 'asgn-101') return mockAssignmentPastStrict;
      if (id === 'asgn-102') return mockAssignmentPastFlexible;
      return null;
    },
  } as unknown as AssignmentRepository;

  const service = new SubmissionService(mockSubRepo, mockAsgnRepo);

  it('should accept submission before deadline and set isLate to false', async () => {
    const sub = await service.submitAssignment({
      assignmentId: 'asgn-100',
      studentId: 'usr-student',
      submissionText: 'My Answer',
    });

    expect(sub.status).toBe('submitted');
    expect(sub.isLate).toBe(false);
  });

  it('should reject submission past deadline if allowLateSubmission is false', async () => {
    await expect(
      service.submitAssignment({
        assignmentId: 'asgn-101',
        studentId: 'usr-student',
        submissionText: 'Late Answer',
      }),
    ).rejects.toThrow(ValidationError);
  });

  it('should accept submission past deadline and flag isLate as true if late submission permitted', async () => {
    const sub = await service.submitAssignment({
      assignmentId: 'asgn-102',
      studentId: 'usr-student',
      submissionText: 'Late Answer',
    });

    expect(sub.status).toBe('submitted');
    expect(sub.isLate).toBe(true);
  });
});
