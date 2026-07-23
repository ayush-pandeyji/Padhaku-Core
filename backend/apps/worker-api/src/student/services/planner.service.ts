import type { PlannerRepository } from '../repositories/planner.repository';
import type { BookmarkEntity, PlannerGoalEntity } from '../types/student.types';

export class PlannerService {
  constructor(private plannerRepository: PlannerRepository) {}

  public async createGoal(data: {
    studentId: string;
    title: string;
    description?: string | null;
    planType?: 'daily' | 'weekly' | 'monthly' | 'exam_countdown';
    targetDate: string;
    reminderAt?: string | null;
  }): Promise<PlannerGoalEntity> {
    return await this.plannerRepository.createGoal(data);
  }

  public async getGoals(studentId: string, planType?: string): Promise<PlannerGoalEntity[]> {
    return await this.plannerRepository.listGoals(studentId, planType);
  }

  public async getCalendarEvents(
    studentId: string,
  ): Promise<Array<{ id: string; title: string; date: string; type: string }>> {
    const goals = await this.plannerRepository.listGoals(studentId);
    return goals.map((g) => ({
      id: g.id,
      title: g.title,
      date: g.targetDate,
      type: g.planType,
    }));
  }

  public async toggleBookmark(
    studentId: string,
    resourceType: BookmarkEntity['resourceType'],
    resourceId: string,
  ): Promise<{ bookmarked: boolean }> {
    const existing = await this.plannerRepository.listBookmarks(studentId, resourceType);
    const match = existing.find((b) => b.resourceId === resourceId);

    if (match) {
      await this.plannerRepository.removeBookmark(studentId, resourceType, resourceId);
      return { bookmarked: false };
    }

    await this.plannerRepository.addBookmark(studentId, resourceType, resourceId);
    return { bookmarked: true };
  }

  public async listBookmarks(studentId: string, resourceType?: string): Promise<BookmarkEntity[]> {
    return await this.plannerRepository.listBookmarks(studentId, resourceType);
  }
}
