import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  RubricScoreEntity,
  SubmissionEntity,
  SubmissionStatus,
} from '../types/assignment.types';

export class SubmissionRepository extends BaseRepository<
  SubmissionEntity,
  {
    assignmentId: string;
    studentId: string;
    submissionText?: string | null;
    attachmentAssetId?: string | null;
  },
  Partial<SubmissionEntity>
> {
  constructor(db: D1Database) {
    super(db, 'assignment_submissions');
  }

  /**
   * Saves or updates a student's assignment draft or final submission session.
   */
  public async saveSubmission(data: {
    assignmentId: string;
    studentId: string;
    status?: SubmissionStatus;
    submissionText?: string | null;
    attachmentAssetId?: string | null;
    isLate?: boolean;
    submittedAt?: string | null;
    studentFeedback?: string | null;
  }): Promise<SubmissionEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO assignment_submissions
           (id, assignment_id, student_id, status, submission_text, attachment_asset_id, submitted_at, is_late, student_feedback, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(assignment_id, student_id) DO UPDATE SET
             status = COALESCE(excluded.status, assignment_submissions.status),
             submission_text = COALESCE(excluded.submission_text, assignment_submissions.submission_text),
             attachment_asset_id = COALESCE(excluded.attachment_asset_id, assignment_submissions.attachment_asset_id),
             submitted_at = COALESCE(excluded.submitted_at, assignment_submissions.submitted_at),
             is_late = COALESCE(excluded.is_late, assignment_submissions.is_late),
             student_feedback = COALESCE(excluded.student_feedback, assignment_submissions.student_feedback),
             updated_at = excluded.updated_at`,
        )
        .bind(
          id,
          data.assignmentId,
          data.studentId,
          data.status || 'draft',
          data.submissionText || null,
          data.attachmentAssetId || null,
          data.submittedAt || null,
          data.isLate ? 1 : 0,
          data.studentFeedback || null,
          now,
          now,
        )
        .run();

      const saved = await this.findSubmissionByAssignmentAndStudent(
        data.assignmentId,
        data.studentId,
      );
      if (!saved) {
        throw new Error('Submission save verification failed');
      }

      return saved;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving assignment submission: ${error.message}`);
    }
  }

  /**
   * Finds a submission by ID.
   */
  public async findSubmissionById(id: string): Promise<SubmissionEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM assignment_submissions WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const sub = this.mapRowToSubmission(row);
      const rubricScores = await this.findRubricScoresBySubmissionId(id);

      return { ...sub, rubricScores };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed finding submission '${id}': ${error.message}`);
    }
  }

  /**
   * Finds a student's submission session for an assignment.
   */
  public async findSubmissionByAssignmentAndStudent(
    assignmentId: string,
    studentId: string,
  ): Promise<SubmissionEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM assignment_submissions WHERE assignment_id = ? AND student_id = ?')
        .bind(assignmentId, studentId)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const sub = this.mapRowToSubmission(row);
      const rubricScores = await this.findRubricScoresBySubmissionId(sub.id);

      return { ...sub, rubricScores };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed finding student submission: ${error.message}`);
    }
  }

  /**
   * Retrieves all student submissions for an assignment.
   */
  public async findSubmissionsByAssignmentId(assignmentId: string): Promise<SubmissionEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM assignment_submissions WHERE assignment_id = ? ORDER BY created_at DESC',
        )
        .bind(assignmentId)
        .all<Record<string, unknown>>();

      const list: SubmissionEntity[] = [];
      for (const row of results || []) {
        const sub = this.mapRowToSubmission(row);
        const rubricScores = await this.findRubricScoresBySubmissionId(sub.id);
        list.push({ ...sub, rubricScores });
      }

      return list;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed querying assignment submissions: ${error.message}`);
    }
  }

  /**
   * Teacher evaluates a submission with overall score, feedback, and rubric scores.
   */
  public async evaluateSubmission(data: {
    submissionId: string;
    score: number;
    teacherFeedback?: string | null;
    evaluatorId: string;
    rubricScores?: Array<{ rubricId: string; pointsAwarded: number; comments?: string }>;
  }): Promise<SubmissionEntity> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `UPDATE assignment_submissions
           SET status = 'graded', score = ?, teacher_feedback = ?, evaluator_id = ?, evaluated_at = ?, updated_at = ?
           WHERE id = ?`,
        )
        .bind(
          data.score,
          data.teacherFeedback || null,
          data.evaluatorId,
          now,
          now,
          data.submissionId,
        )
        .run();

      // Save rubric breakdown scores if provided
      if (data.rubricScores && data.rubricScores.length > 0) {
        for (const rs of data.rubricScores) {
          const rId = crypto.randomUUID();
          await this.db
            .prepare(
              `INSERT INTO assignment_submission_rubric_scores
               (id, submission_id, rubric_id, points_awarded, comments)
               VALUES (?, ?, ?, ?, ?)
               ON CONFLICT(submission_id, rubric_id) DO UPDATE SET
                 points_awarded = excluded.points_awarded,
                 comments = excluded.comments`,
            )
            .bind(rId, data.submissionId, rs.rubricId, rs.pointsAwarded, rs.comments || null)
            .run();
        }
      }

      const updated = await this.findSubmissionById(data.submissionId);
      return updated!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed evaluating submission '${data.submissionId}': ${error.message}`,
      );
    }
  }

  private async findRubricScoresBySubmissionId(submissionId: string): Promise<RubricScoreEntity[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM assignment_submission_rubric_scores WHERE submission_id = ?')
      .bind(submissionId)
      .all<Record<string, unknown>>();

    return (results || []).map((row) => ({
      id: row.id as string,
      submissionId: row.submission_id as string,
      rubricId: row.rubric_id as string,
      pointsAwarded: Number(row.points_awarded || 0),
      comments: (row.comments as string) || null,
    }));
  }

  private mapRowToSubmission(row: Record<string, unknown>): SubmissionEntity {
    return {
      id: row.id as string,
      assignmentId: row.assignment_id as string,
      studentId: row.student_id as string,
      status: row.status as SubmissionStatus,
      submissionText: (row.submission_text as string) || null,
      attachmentAssetId: (row.attachment_asset_id as string) || null,
      submittedAt: (row.submitted_at as string) || null,
      isLate: Number(row.is_late) === 1,
      score: row.score === null ? null : Number(row.score),
      teacherFeedback: (row.teacher_feedback as string) || null,
      studentFeedback: (row.student_feedback as string) || null,
      evaluatorId: (row.evaluator_id as string) || null,
      evaluatedAt: (row.evaluated_at as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
