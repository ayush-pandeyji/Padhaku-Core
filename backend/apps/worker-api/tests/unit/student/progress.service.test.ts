import { describe, expect, it } from 'vitest';
import type { ChallengeRepository } from '../../../src/student/repositories/challenge.repository';
import type { ProgressRepository } from '../../../src/student/repositories/progress.repository';
import type { StudentRepository } from '../../../src/student/repositories/student.repository';
import { ProgressService } from '../../../src/student/services/progress.service';
import type {
  GamificationEntity,
  StudentProgressEntity,
} from '../../../src/student/types/student.types';

const makeProgress = (name: string, mastery: number): StudentProgressEntity => ({
  id: `prog-${mastery}`,
  studentId: 'usr-1',
  subjectId: 'subj-1',
  topicId: null,
  resourceType: 'topic',
  resourceName: name,
  completedItems: mastery,
  totalItems: 100,
  masteryScore: mastery,
  lastStudiedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const strongTopic = makeProgress('OS Memory Management', 85);
const weakTopic = makeProgress('Network Protocols', 30);

const mockProgressRepo = {
  upsertProgress: async (_sid: string, data: Partial<StudentProgressEntity>) => ({
    ...strongTopic,
    ...data,
  }),
  listProgress: async () => [strongTopic, weakTopic],
  getStrongTopics: async () => [strongTopic],
  getWeakTopics: async () => [weakTopic],
} as unknown as ProgressRepository;

const mockStudentRepo = {
  getGamification: async () =>
    ({
      studentId: 'usr-1',
      xpPoints: 1500,
      level: 2,
      streakCount: 7,
      coins: 80,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }) as GamificationEntity,
} as unknown as StudentRepository;

const mockChallengeRepo = {
  getDailyChallengeStreak: async () => 4,
} as unknown as ChallengeRepository;

const service = new ProgressService(mockProgressRepo, mockStudentRepo, mockChallengeRepo);

describe('ProgressService', () => {
  it('should build analytics summary with correct XP and level', async () => {
    const analytics = await service.getAnalyticsSummary('usr-1');
    expect(analytics.totalXp).toBe(1500);
    expect(analytics.level).toBe(2);
    expect(analytics.streakCount).toBe(7);
    expect(analytics.dailyChallengeStreak).toBe(4);
  });

  it('should calculate overall accuracy as average mastery', async () => {
    const analytics = await service.getAnalyticsSummary('usr-1');
    // (85 + 30) / 2 = 57.5 → Math.round = 58
    expect(analytics.overallAccuracy).toBe(58);
  });

  it('should surface strong and weak topics', async () => {
    const analytics = await service.getAnalyticsSummary('usr-1');
    expect(analytics.strongTopics[0].masteryScore).toBe(85);
    expect(analytics.weakTopics[0].masteryScore).toBe(30);
  });
});
