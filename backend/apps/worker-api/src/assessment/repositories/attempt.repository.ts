import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  AttemptResponseEntity,
  AttemptStatus,
  QuizAttemptEntity,
} from '../types/assessment.types';

export class AttemptRepository extends BaseRepository<
  QuizAttemptEntity,
  { quizId: string; studentId: string; attemptNumber?: number },
  Partial<QuizAttemptEntity>
> {
  constructor(db: D1Database) {
    super(db, 'quiz_attempts');
  }

  /**
   * Starts a new attempt execution session for a student.
   */
  public async createAttempt(quizId: string, studentId: string): Promise<QuizAttemptEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      // Calculate attempt number sequence
      const existing = await this.db
        .prepare('SELECT COUNT(*) as count FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?')
        .bind(quizId, studentId)
        .first<{ count: number }>();

      const attemptNumber = (existing?.count || 0) + 1;

      await this.db
        .prepare(
          `INSERT INTO quiz_attempts 
           (id, quiz_id, student_id, attempt_number, status, time_spent_seconds, started_at)
           VALUES (?, ?, ?, ?, 'in_progress', 0, ?)`,
        )
        .bind(id, quizId, studentId, attemptNumber, now)
        .run();

      const created = await this.findAttemptById(id);
      if (!created) {
        throw new Error('Attempt initialization failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed initializing quiz attempt: ${error.message}`);
    }
  }

  /**
   * Finds an attempt by ID.
   */
  public async findAttemptById(id: string): Promise<QuizAttemptEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM quiz_attempts WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToAttempt(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed finding attempt '${id}': ${error.message}`);
    }
  }

  /**
   * Finds an active `in_progress` attempt for a student.
   */
  public async findActiveAttempt(
    quizId: string,
    studentId: string,
  ): Promise<QuizAttemptEntity | null> {
    try {
      const row = await this.db
        .prepare(
          'SELECT * FROM quiz_attempts WHERE quiz_id = ? AND student_id = ? AND status = "in_progress" LIMIT 1',
        )
        .bind(quizId, studentId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToAttempt(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed finding active attempt: ${error.message}`);
    }
  }

  /**
   * Auto-saves or updates a student's answer response, bookmark, or review status for a question.
   */
  public async saveResponse(data: {
    attemptId: string;
    questionId: string;
    userResponse?: string | null;
    isBookmarked?: boolean;
    isMarkedForReview?: boolean;
    timeSpentSeconds?: number;
    isCorrect?: boolean | null;
    marksAwarded?: number | null;
  }): Promise<AttemptResponseEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO quiz_attempt_responses
           (id, attempt_id, question_id, user_response, is_bookmarked, is_marked_for_review, time_spent_seconds, is_correct, marks_awarded, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(attempt_id, question_id) DO UPDATE SET
             user_response = COALESCE(excluded.user_response, quiz_attempt_responses.user_response),
             is_bookmarked = COALESCE(excluded.is_bookmarked, quiz_attempt_responses.is_bookmarked),
             is_marked_for_review = COALESCE(excluded.is_marked_for_review, quiz_attempt_responses.is_marked_for_review),
             time_spent_seconds = quiz_attempt_responses.time_spent_seconds + excluded.time_spent_seconds,
             is_correct = COALESCE(excluded.is_correct, quiz_attempt_responses.is_correct),
             marks_awarded = COALESCE(excluded.marks_awarded, quiz_attempt_responses.marks_awarded),
             updated_at = excluded.updated_at`,
        )
        .bind(
          id,
          data.attemptId,
          data.questionId,
          data.userResponse || null,
          data.isBookmarked ? 1 : 0,
          data.isMarkedForReview ? 1 : 0,
          data.timeSpentSeconds || 0,
          data.isCorrect === undefined || data.isCorrect === null ? null : data.isCorrect ? 1 : 0,
          data.marksAwarded ?? null,
          now,
          now,
        )
        .run();

      const row = await this.db
        .prepare('SELECT * FROM quiz_attempt_responses WHERE attempt_id = ? AND question_id = ?')
        .bind(data.attemptId, data.questionId)
        .first<Record<string, unknown>>();

      return this.mapRowToResponse(row!);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed auto-saving response: ${error.message}`);
    }
  }

  /**
   * Retrieves all saved responses for a given attempt.
   */
  public async findResponsesByAttemptId(attemptId: string): Promise<AttemptResponseEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM quiz_attempt_responses WHERE attempt_id = ?')
        .bind(attemptId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRowToResponse(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching attempt responses: ${error.message}`);
    }
  }

  /**
   * Marks an attempt session as submitted or completed.
   */
  public async completeAttempt(
    attemptId: string,
    totalScore: number,
    percentage: number,
    timeSpentSeconds: number,
  ): Promise<QuizAttemptEntity> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `UPDATE quiz_attempts 
           SET status = 'submitted', total_score = ?, percentage = ?, time_spent_seconds = ?, submitted_at = ? 
           WHERE id = ?`,
        )
        .bind(totalScore, percentage, timeSpentSeconds, now, attemptId)
        .run();

      const updated = await this.findAttemptById(attemptId);
      return updated!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed marking attempt complete: ${error.message}`);
    }
  }

  private mapRowToAttempt(row: Record<string, unknown>): QuizAttemptEntity {
    return {
      id: row.id as string,
      quizId: row.quiz_id as string,
      studentId: row.student_id as string,
      attemptNumber: Number(row.attempt_number || 1),
      status: row.status as AttemptStatus,
      timeSpentSeconds: Number(row.time_spent_seconds || 0),
      totalScore: row.total_score === null ? null : Number(row.total_score),
      percentage: row.percentage === null ? null : Number(row.percentage),
      startedAt: row.started_at as string,
      submittedAt: (row.submitted_at as string) || null,
    };
  }

  private mapRowToResponse(row: Record<string, unknown>): AttemptResponseEntity {
    return {
      id: row.id as string,
      attemptId: row.attempt_id as string,
      questionId: row.question_id as string,
      userResponse: (row.user_response as string) || null,
      isBookmarked: Number(row.is_bookmarked) === 1,
      isMarkedForReview: Number(row.is_marked_for_review) === 1,
      timeSpentSeconds: Number(row.time_spent_seconds || 0),
      isCorrect: row.is_correct === null ? null : Number(row.is_correct) === 1,
      marksAwarded: row.marks_awarded === null ? null : Number(row.marks_awarded),
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
