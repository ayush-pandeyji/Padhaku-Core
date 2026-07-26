// src/modules/realtime/services/GamificationService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';
import type { StudentGamificationProfile } from '../types/realtime.types';

export class GamificationService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
  ) {}

  /**
   * Awards XP to a student and recalculates level.
   */
  async awardXp(studentId: string, xpAmount: number): Promise<StudentGamificationProfile> {
    this.logger.info('GamificationService: awarding XP', { studentId, xpAmount });

    let current = await this.repository.getGamificationProfile(studentId);
    if (!current) {
      current = await this.repository.upsertGamificationProfile({
        studentId,
        xp: 0,
        coins: 0,
        level: 1,
        currentStreak: 1,
        longestStreak: 1,
        title: 'Novice Scholar',
      });
    }

    const newXp = current.xp + xpAmount;
    // Level boundary calculation: 1000 XP per level
    const newLevel = Math.max(1, Math.floor(newXp / 1000) + 1);

    // Award level-up badge if level increases
    if (newLevel > current.level) {
      await this.repository.awardBadge(studentId, `Level ${newLevel} Scholar`, '🎖️');
    }

    const updated = await this.repository.upsertGamificationProfile({
      studentId,
      xp: newXp,
      coins: current.coins + Math.floor(xpAmount * 0.1),
      level: newLevel,
      currentStreak: current.currentStreak,
      longestStreak: current.longestStreak,
      title: this.getTitleForLevel(newLevel),
    });

    return updated;
  }

  /**
   * Tracks and increments student study streaks.
   */
  async recordDailyActivity(studentId: string): Promise<StudentGamificationProfile> {
    this.logger.info('GamificationService: recording daily streak', { studentId });

    let current = await this.repository.getGamificationProfile(studentId);
    if (!current) {
      current = await this.repository.upsertGamificationProfile({
        studentId,
        xp: 100,
        coins: 10,
        level: 1,
        currentStreak: 1,
        longestStreak: 1,
        title: 'Novice Scholar',
      });
      return current;
    }

    const newStreak = current.currentStreak + 1;
    const maxStreak = Math.max(newStreak, current.longestStreak);

    // Award badge if streak milestones are hit
    if (newStreak === 3) {
      await this.repository.unlockAchievement(studentId, 'Consistent Learner', 'Unlock a 3-day learning streak', 200);
      await this.repository.awardBadge(studentId, '3-Day Streak Badge', '🔥');
    }

    const updated = await this.repository.upsertGamificationProfile({
      studentId,
      xp: current.xp + 50,
      coins: current.coins + 5,
      level: current.level,
      currentStreak: newStreak,
      longestStreak: maxStreak,
      title: current.title,
    });

    return updated;
  }

  private getTitleForLevel(level: number): string {
    if (level >= 10) return 'Grandmaster Academic';
    if (level >= 5) return 'Elite Scholar';
    return 'Novice Scholar';
  }
}
