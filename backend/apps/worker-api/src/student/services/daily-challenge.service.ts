import type { ChallengeRepository } from '../repositories/challenge.repository';
import type { StudentRepository } from '../repositories/student.repository';
import type { DailyChallengeEntity } from '../types/student.types';

export class DailyChallengeService {
  constructor(
    private challengeRepository: ChallengeRepository,
    private studentRepository: StudentRepository,
  ) {}

  public async getTodayChallenge(studentId: string): Promise<DailyChallengeEntity> {
    return this.challengeRepository.ensureTodayChallenge(studentId);
  }

  public async startChallenge(studentId: string): Promise<DailyChallengeEntity | null> {
    return this.challengeRepository.startChallenge(studentId);
  }

  public async submitChallenge(
    studentId: string,
    score: number,
    maxScore: number,
  ): Promise<{ challenge: DailyChallengeEntity | null; xpAwarded: number; coinsAwarded: number }> {
    // Award XP based on percentage correct
    const pct = maxScore > 0 ? score / maxScore : 0;
    const xpEarned = Math.round(pct * 50); // max 50 XP per daily challenge
    const coinsEarned = Math.round(pct * 10); // max 10 coins per daily challenge

    const challenge = await this.challengeRepository.completeChallenge(
      studentId,
      score,
      maxScore,
      xpEarned,
      coinsEarned,
    );

    // Award XP to gamification state
    if (xpEarned > 0) {
      const current = await this.studentRepository.getGamification(studentId);
      const newXp = (current?.xpPoints ?? 0) + xpEarned;
      const newCoins = (current?.coins ?? 0) + coinsEarned;
      const newLevel = Math.floor(newXp / 1000) + 1;
      await this.studentRepository.saveGamification(studentId, {
        xpPoints: newXp,
        coins: newCoins,
        level: newLevel,
        lastActiveDate: new Date().toISOString().slice(0, 10),
      });
    }

    return { challenge, xpAwarded: xpEarned, coinsAwarded: coinsEarned };
  }

  public async getChallengeHistory(studentId: string, limit = 30): Promise<DailyChallengeEntity[]> {
    return this.challengeRepository.getChallengeHistory(studentId, limit);
  }

  public async getChallengeStreak(studentId: string): Promise<{ streak: number }> {
    const streak = await this.challengeRepository.getDailyChallengeStreak(studentId);
    return { streak };
  }
}
