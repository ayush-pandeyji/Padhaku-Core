import { describe, expect, it } from 'vitest';
import type { ChallengeRepository } from '../../../src/student/repositories/challenge.repository';
import type { StudentRepository } from '../../../src/student/repositories/student.repository';
import { DailyChallengeService } from '../../../src/student/services/daily-challenge.service';
import type {
  DailyChallengeEntity,
  GamificationEntity,
} from '../../../src/student/types/student.types';

const baseChallenge: DailyChallengeEntity = {
  id: 'chal-1',
  studentId: 'usr-1',
  challengeDate: new Date().toISOString().slice(0, 10),
  status: 'pending',
  xpEarned: 0,
  coinsEarned: 0,
  createdAt: new Date().toISOString(),
};

const baseGamification: GamificationEntity = {
  studentId: 'usr-1',
  xpPoints: 500,
  coins: 20,
  level: 1,
  streakCount: 3,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockChallengeRepo = {
  ensureTodayChallenge: async () => baseChallenge,
  startChallenge: async () => ({ ...baseChallenge, status: 'in_progress' as const }),
  completeChallenge: async (
    _sid: string,
    score: number,
    maxScore: number,
    xp: number,
    coins: number,
  ) =>
    ({
      ...baseChallenge,
      status: 'completed' as const,
      score,
      maxScore,
      xpEarned: xp,
      coinsEarned: coins,
      completedAt: new Date().toISOString(),
    }) as DailyChallengeEntity,
  getChallengeHistory: async () => [baseChallenge],
  getDailyChallengeStreak: async () => 5,
} as unknown as ChallengeRepository;

const mockStudentRepo = {
  getGamification: async () => baseGamification,
  saveGamification: async (_id: string, data: Partial<GamificationEntity>) => ({
    ...baseGamification,
    ...data,
  }),
} as unknown as StudentRepository;

const service = new DailyChallengeService(mockChallengeRepo, mockStudentRepo);

describe('DailyChallengeService', () => {
  it('should return today challenge', async () => {
    const challenge = await service.getTodayChallenge('usr-1');
    expect(challenge.status).toBe('pending');
    expect(challenge.studentId).toBe('usr-1');
  });

  it('should award correct XP on submit (100% score → 50 XP, 10 coins)', async () => {
    const result = await service.submitChallenge('usr-1', 10, 10);
    expect(result.xpAwarded).toBe(50);
    expect(result.coinsAwarded).toBe(10);
    expect(result.challenge?.status).toBe('completed');
  });

  it('should award partial XP on 50% score → 25 XP', async () => {
    const result = await service.submitChallenge('usr-1', 5, 10);
    expect(result.xpAwarded).toBe(25);
    expect(result.coinsAwarded).toBe(5);
  });

  it('should return daily challenge streak', async () => {
    const { streak } = await service.getChallengeStreak('usr-1');
    expect(streak).toBe(5);
  });
});
