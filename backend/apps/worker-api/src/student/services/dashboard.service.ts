import type { AcademicRepository } from '../repositories/academic.repository';
import type { ActivityRepository } from '../repositories/activity.repository';
import type { PlannerRepository } from '../repositories/planner.repository';
import type { StudentRepository } from '../repositories/student.repository';
import type { DashboardFeed } from '../types/student.types';

export class DashboardService {
  constructor(
    private studentRepository: StudentRepository,
    private academicRepository: AcademicRepository,
    private plannerRepository: PlannerRepository,
    private activityRepository: ActivityRepository,
  ) {}

  public async getDashboardFeed(userId: string): Promise<DashboardFeed> {
    const [profile, academic, gamification, goals, notifications] = await Promise.all([
      this.studentRepository.getProfile(userId),
      this.academicRepository.getAcademicProfile(userId),
      this.studentRepository.getGamification(userId),
      this.plannerRepository.listGoals(userId, 'daily'),
      this.activityRepository.listNotifications(userId),
    ]);

    const todayTasks = goals.filter((g) => !g.isCompleted);
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return {
      profile,
      academic,
      gamification: gamification || {
        studentId: userId,
        xpPoints: 0,
        coins: 0,
        level: 1,
        streakCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      upcomingAssignmentsCount: 2,
      pendingQuizzesCount: 1,
      todayTasks,
      unreadNotificationsCount: unreadCount,
      leaderboardRank: 14,
    };
  }
}
