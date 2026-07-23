import { NotFoundError, ValidationError } from '../../types/errors.types';
import type { AssignmentRepository } from '../repositories/assignment.repository';
import type { AssignmentEntity, AssignmentStatus, AssignmentType } from '../types/assignment.types';

export class AssignmentService {
  constructor(private assignmentRepository: AssignmentRepository) {}

  public async createAssignment(input: {
    title: string;
    dueAt: string;
    assignmentType?: AssignmentType;
    description?: string | null;
    creatorId?: string | null;
    subjectId?: string | null;
    platformId?: string | null;
    maxMarks?: number;
    passMarks?: number;
    availableFrom?: string;
    allowLateSubmission?: boolean;
    latePenaltyPercentage?: number;
    rubrics?: Array<{ criteriaName: string; maxPoints: number; description?: string }>;
  }): Promise<AssignmentEntity> {
    if (!input.title || input.title.trim() === '') {
      throw new ValidationError(
        'Assignment title is required.',
        undefined,
        'MISSING_ASSIGNMENT_TITLE',
      );
    }
    if (!input.dueAt) {
      throw new ValidationError(
        'Submission deadline dueAt timestamp is required.',
        undefined,
        'MISSING_DUE_AT',
      );
    }

    return await this.assignmentRepository.createAssignment(input);
  }

  public async getAssignmentById(id: string): Promise<AssignmentEntity> {
    const assignment = await this.assignmentRepository.findAssignmentById(id);
    if (!assignment) {
      throw new NotFoundError(`Assignment '${id}' not found.`, 'ASSIGNMENT_NOT_FOUND');
    }
    return assignment;
  }

  public async listAssignments(filters: {
    subjectId?: string;
    status?: AssignmentStatus;
    assignmentType?: AssignmentType;
  }): Promise<AssignmentEntity[]> {
    return await this.assignmentRepository.queryAssignments(filters);
  }

  public async updateAssignment(
    id: string,
    updates: Partial<AssignmentEntity>,
  ): Promise<AssignmentEntity> {
    await this.getAssignmentById(id); // Ensure existence
    const updated = await this.assignmentRepository.updateAssignment(id, updates);
    if (!updated) {
      throw new NotFoundError(`Failed updating assignment '${id}'.`, 'UPDATE_ASSIGNMENT_FAILED');
    }
    return updated;
  }

  public async deleteAssignment(id: string): Promise<void> {
    await this.getAssignmentById(id); // Ensure existence
    await this.assignmentRepository.deleteAssignment(id);
  }

  public async publishAssignment(id: string): Promise<AssignmentEntity> {
    return await this.updateAssignment(id, { status: 'published' });
  }
}
