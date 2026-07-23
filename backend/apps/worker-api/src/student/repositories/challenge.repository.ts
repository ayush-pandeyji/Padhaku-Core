import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { DailyChallengeEntity } from '../types/student.types';

export class ChallengeRepository extends BaseRepository<
  DailyChallengeEntity,
  { studentId: string; challengeDate: string },
  Partial<DailyChallengeEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_daily_challenges');
  }

  public async getTodayChallenge(studentId: string): Promise<DailyChallengeEntity | null> {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const row = await this.db
        .prepare(
          'SELECT * FROM student_daily_challenges WHERE student_id = ? AND challenge_date = ?',
        )
        .bind(studentId, today)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRow(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching today's challenge: ${error.message}`);
    }
  }

  public async ensureTodayChallenge(studentId: string): Promise<DailyChallengeEntity> {
    const existing = await this.getTodayChallenge(studentId);
    if (existing) return existing;

    const id = crypto.randomUUID();
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO student_daily_challenges
           (id, student_id, challenge_date, status, xp_earned, coins_earned, created_at)
           VALUES (?, ?, ?, 'pending', 0, 0, ?)
           ON CONFLICT(student_id, challenge_date) DO NOTHING`,
        )
        .bind(id, studentId, today, now)
        .run();

      return (
        (await this.getTodayChallenge(studentId)) ?? {
          id,
          studentId,
          challengeDate: today,
          status: 'pending',
          xpEarned: 0,
          coinsEarned: 0,
          createdAt: now,
        }
      );
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed ensuring today's challenge: ${error.message}`);
    }
  }

  public async startChallenge(studentId: string): Promise<DailyChallengeEntity | null> {
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    try {
      await this.db
        .prepare(
          `UPDATE student_daily_challenges
           SET status = 'in_progress', started_at = ?
           WHERE student_id = ? AND challenge_date = ? AND status = 'pending'`,
        )
        .bind(now, studentId, today)
        .run();
      return this.getTodayChallenge(studentId);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed starting challenge: ${error.message}`);
    }
  }

  public async completeChallenge(
    studentId: string,
    score: number,
    maxScore: number,
    xpEarned: number,
    coinsEarned: number,
  ): Promise<DailyChallengeEntity | null> {
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    try {
      await this.db
        .prepare(
          `UPDATE student_daily_challenges
           SET status = 'completed', score = ?, max_score = ?,
               xp_earned = ?, coins_earned = ?, completed_at = ?
           WHERE student_id = ? AND challenge_date = ?`,
        )
        .bind(score, maxScore, xpEarned, coinsEarned, now, studentId, today)
        .run();
      return this.getTodayChallenge(studentId);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed completing challenge: ${error.message}`);
    }
  }

  public async getChallengeHistory(studentId: string, limit = 30): Promise<DailyChallengeEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM student_daily_challenges WHERE student_id = ? ORDER BY challenge_date DESC LIMIT ?',
        )
        .bind(studentId, limit)
        .all<Record<string, unknown>>();

      return (results ?? []).map((r) => this.mapRow(r));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching challenge history: ${error.message}`);
    }
  }

  /** Count consecutive completed challenge days */
  public async getDailyChallengeStreak(studentId: string): Promise<number> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT challenge_date FROM student_daily_challenges
           WHERE student_id = ? AND status = 'completed'
           ORDER BY challenge_date DESC LIMIT 60`,
        )
        .bind(studentId)
        .all<{ challenge_date: string }>();

      if (!results || results.length === 0) return 0;

      let streak = 0;
      let cursor = new Date();
      cursor.setHours(0, 0, 0, 0);

      for (const { challenge_date } of results) {
        const d = new Date(challenge_date);
        d.setHours(0, 0, 0, 0);
        const diff = Math.round((cursor.getTime() - d.getTime()) / 86400000);
        if (diff <= 1) {
          streak++;
          cursor = d;
        } else {
          break;
        }
      }

      return streak;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed calculating challenge streak: ${error.message}`);
    }
  }

  private mapRow(row: Record<string, unknown>): DailyChallengeEntity {
    return {
      id: row.id as string,
      studentId: row.student_id as string,
      challengeDate: row.challenge_date as string,
      challengeRefId: (row.challenge_ref_id as string) ?? null,
      status: row.status as DailyChallengeEntity['status'],
      score: row.score !== null ? Number(row.score) : null,
      maxScore: row.max_score !== null ? Number(row.max_score) : null,
      xpEarned: Number(row.xp_earned ?? 0),
      coinsEarned: Number(row.coins_earned ?? 0),
      startedAt: (row.started_at as string) ?? null,
      completedAt: (row.completed_at as string) ?? null,
      createdAt: row.created_at as string,
    };
  }
}
