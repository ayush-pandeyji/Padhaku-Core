import { describe, expect, it } from 'vitest';
import type { StudentRepository } from '../../../src/student/repositories/student.repository';
import { GamificationService } from '../../../src/student/services/gamification.service';
import type { GamificationEntity } from '../../../src/student/types/student.types';

describe('GamificationService (XP & Level Progression)', () => {
  const mockGamification: GamificationEntity = {
    studentId: 'usr-student-1',
    xpPoints: 950,
    coins: 50,
    level: 1,
    streakCount: 5,
    lastActiveDate: '2026-07-22',
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockStudentRepo = {
    getGamification: async (id: string) => (id === 'usr-student-1' ? mockGamification : null),
    saveGamification: async (_id: string, data: Partial<GamificationEntity>) => ({
      ...mockGamification,
      ...data,
    }),
  } as unknown as StudentRepository;

  const service = new GamificationService(mockStudentRepo);

  it('should award XP points, level up student, and increment streak count', async () => {
    // Award 100 XP points -> total 1050 XP -> Level 2
    const updated = await service.awardXp('usr-student-1', 100, 10);

    expect(updated.xpPoints).toBe(1050);
    expect(updated.level).toBe(2);
    expect(updated.coins).toBe(60);
    expect(updated.streakCount).toBe(6);
  });
});
