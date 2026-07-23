import type { ChallengeRepository } from '../repositories/challenge.repository';
import type { ProgressRepository } from '../repositories/progress.repository';
import type { StudentRepository } from '../repositories/student.repository';
import type { AnalyticsSummary, StudentProgressEntity } from '../types/student.types';

export class ProgressService {
  constructor(
    private progressRepository: ProgressRepository,
    private studentRepository: StudentRepository,
    private challengeRepository: ChallengeRepository,
  ) {}

  public async upsertProgress(
    studentId: string,
    data: {
      subjectId?: string | null;
      topicId?: string | null;
      resourceType: StudentProgressEntity['resourceType'];
      resourceName: string;
      completedItems?: number;
      totalItems?: number;
      masteryScore?: number;
    },
  ): Promise<StudentProgressEntity> {
    return this.progressRepository.upsertProgress(studentId, data);
  }

  public async listProgress(
    studentId: string,
    resourceType?: StudentProgressEntity['resourceType'],
  ): Promise<StudentProgressEntity[]> {
    return this.progressRepository.listProgress(studentId, resourceType);
  }

  public async getAnalyticsSummary(studentId: string): Promise<AnalyticsSummary> {
    const [gamification, strongTopics, weakTopics, recentProgress, challengeStreak] =
      await Promise.all([
        this.studentRepository.getGamification(studentId),
        this.progressRepository.getStrongTopics(studentId, 5),
        this.progressRepository.getWeakTopics(studentId, 5),
        this.progressRepository.listProgress(studentId),
        this.challengeRepository.getDailyChallengeStreak(studentId),
      ]);

    // Calculate overall accuracy from mastery scores
    const allProgress = await this.progressRepository.listProgress(studentId, 'topic');
    const overallAccuracy =
      allProgress.length > 0
        ? Math.round(allProgress.reduce((sum, p) => sum + p.masteryScore, 0) / allProgress.length)
        : 0;

    // Estimate study minutes from completed items (assume 5 min per item)
    const totalStudyMinutes = allProgress.reduce((sum, p) => sum + p.completedItems * 5, 0);

    return {
      totalXp: gamification?.xpPoints ?? 0,
      level: gamification?.level ?? 1,
      streakCount: gamification?.streakCount ?? 0,
      overallAccuracy,
      totalStudyMinutes,
      strongTopics,
      weakTopics,
      recentProgress: recentProgress.slice(0, 5),
      dailyChallengeStreak: challengeStreak,
    };
  }
}
