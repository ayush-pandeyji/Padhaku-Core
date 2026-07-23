import type { StudentRepository } from '../repositories/student.repository';
import type { GamificationEntity } from '../types/student.types';

export class GamificationService {
  constructor(private studentRepository: StudentRepository) {}

  public async getGamificationState(studentId: string): Promise<GamificationEntity> {
    let state = await this.studentRepository.getGamification(studentId);
    if (!state) {
      state = await this.studentRepository.saveGamification(studentId, {
        xpPoints: 0,
        coins: 0,
        level: 1,
        streakCount: 1,
      });
    }
    return state;
  }

  public async awardXp(
    studentId: string,
    points: number,
    coinReward = 0,
  ): Promise<GamificationEntity> {
    const current = await this.getGamificationState(studentId);
    const newXp = current.xpPoints + points;
    const newCoins = current.coins + coinReward;
    const newLevel = Math.floor(newXp / 1000) + 1;

    const today = new Date().toISOString().slice(0, 10);
    let newStreak = current.streakCount;

    if (current.lastActiveDate !== today) {
      newStreak = current.streakCount + 1;
    }

    return await this.studentRepository.saveGamification(studentId, {
      xpPoints: newXp,
      coins: newCoins,
      level: newLevel,
      streakCount: newStreak,
      lastActiveDate: today,
    });
  }
}
