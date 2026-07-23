import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { QuizResultEntity } from '../types/assessment.types';

export class ResultRepository extends BaseRepository<
  QuizResultEntity,
  {
    attemptId: string;
    quizId: string;
    studentId: string;
    score: number;
    totalMarks: number;
    accuracyPercentage: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
  },
  Partial<QuizResultEntity>
> {
  constructor(db: D1Database) {
    super(db, 'quiz_results');
  }

  /**
   * Registers a completed assessment result scorecard.
   */
  public async createResult(data: {
    attemptId: string;
    quizId: string;
    studentId: string;
    score: number;
    totalMarks: number;
    accuracyPercentage: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
    rank?: number | null;
    percentile?: number | null;
    analytics?: Record<string, unknown> | null;
  }): Promise<QuizResultEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const analyticsJson = data.analytics ? JSON.stringify(data.analytics) : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO quiz_results
           (id, attempt_id, quiz_id, student_id, score, total_marks, accuracy_percentage, correct_count, incorrect_count, unattempted_count, rank, percentile, analytics, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.attemptId,
          data.quizId,
          data.studentId,
          data.score,
          data.totalMarks,
          data.accuracyPercentage,
          data.correctCount,
          data.incorrectCount,
          data.unattemptedCount,
          data.rank || null,
          data.percentile || null,
          analyticsJson,
          now,
        )
        .run();

      const created = await this.findResultByAttemptId(data.attemptId);
      if (!created) {
        throw new Error('Result creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed storing quiz result: ${error.message}`);
    }
  }

  /**
   * Finds a result scorecard by attempt ID.
   */
  public async findResultByAttemptId(attemptId: string): Promise<QuizResultEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM quiz_results WHERE attempt_id = ?')
        .bind(attemptId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToResult(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed fetching result for attempt '${attemptId}': ${error.message}`,
      );
    }
  }

  /**
   * Retrieves all completed results for a student.
   */
  public async findStudentResults(studentId: string): Promise<QuizResultEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM quiz_results WHERE student_id = ? ORDER BY created_at DESC')
        .bind(studentId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRowToResult(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed querying student results: ${error.message}`);
    }
  }

  /**
   * Calculates a student's rank position and percentile score relative to all quiz attempt submissions.
   */
  public async calculateRankAndPercentile(
    quizId: string,
    score: number,
  ): Promise<{ rank: number; percentile: number }> {
    try {
      const { results } = await this.db
        .prepare('SELECT score FROM quiz_results WHERE quiz_id = ? ORDER BY score DESC')
        .bind(quizId)
        .all<{ score: number }>();

      const scores = (results || []).map((r) => r.score);
      if (scores.length === 0) {
        return { rank: 1, percentile: 100.0 };
      }

      // Rank calculation (1-indexed position)
      let rank = 1;
      for (const s of scores) {
        if (s > score) rank++;
      }

      // Percentile calculation: (number of scores below student score / total scores) * 100
      const belowCount = scores.filter((s) => s < score).length;
      const percentile = Number(((belowCount / scores.length) * 100).toFixed(2));

      return { rank, percentile };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed calculating rank and percentile: ${error.message}`);
    }
  }

  private mapRowToResult(row: Record<string, unknown>): QuizResultEntity {
    let analytics: Record<string, unknown> | null = null;
    if (row.analytics && typeof row.analytics === 'string') {
      try {
        analytics = JSON.parse(row.analytics);
      } catch {
        analytics = null;
      }
    }

    return {
      id: row.id as string,
      attemptId: row.attempt_id as string,
      quizId: row.quiz_id as string,
      studentId: row.student_id as string,
      score: Number(row.score || 0),
      totalMarks: Number(row.total_marks || 0),
      accuracyPercentage: Number(row.accuracy_percentage || 0),
      correctCount: Number(row.correct_count || 0),
      incorrectCount: Number(row.incorrect_count || 0),
      unattemptedCount: Number(row.unattempted_count || 0),
      rank: row.rank === null ? null : Number(row.rank),
      percentile: row.percentile === null ? null : Number(row.percentile),
      analytics,
      createdAt: row.created_at as string,
    };
  }
}
