import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { AssessmentModuleType, QuizEntity } from '../types/assessment.types';

export class QuizRepository extends BaseRepository<
  QuizEntity,
  {
    title: string;
    moduleType?: AssessmentModuleType;
    description?: string | null;
    creatorId?: string | null;
    subjectId?: string | null;
    platformId?: string | null;
    durationMinutes?: number;
    totalMarks?: number;
    passMarks?: number;
    shuffleQuestions?: boolean;
    showInstantResults?: boolean;
  },
  Partial<QuizEntity>
> {
  constructor(db: D1Database) {
    super(db, 'quizzes');
  }

  /**
   * Registers a new quiz or mock test manifest.
   */
  public async createQuiz(data: {
    title: string;
    moduleType?: AssessmentModuleType;
    description?: string | null;
    creatorId?: string | null;
    subjectId?: string | null;
    platformId?: string | null;
    durationMinutes?: number;
    totalMarks?: number;
    passMarks?: number;
    shuffleQuestions?: boolean;
    showInstantResults?: boolean;
    status?: 'draft' | 'published' | 'closed';
    startAt?: string | null;
    endAt?: string | null;
  }): Promise<QuizEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO quizzes
           (id, title, description, creator_id, subject_id, platform_id, module_type, duration_minutes, total_marks, pass_marks, shuffle_questions, show_instant_results, status, start_at, end_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.title,
          data.description || null,
          data.creatorId || null,
          data.subjectId || null,
          data.platformId || null,
          data.moduleType || 'quiz',
          data.durationMinutes ?? 30,
          data.totalMarks ?? 100,
          data.passMarks ?? 40,
          data.shuffleQuestions === false ? 0 : 1,
          data.showInstantResults === false ? 0 : 1,
          data.status || 'published',
          data.startAt || null,
          data.endAt || null,
          now,
          now,
        )
        .run();

      const created = await this.findQuizById(id);
      if (!created) {
        throw new Error('Quiz creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create quiz manifest: ${error.message}`);
    }
  }

  /**
   * Finds a quiz by ID.
   */
  public async findQuizById(id: string): Promise<QuizEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM quizzes WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToQuiz(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to find quiz '${id}': ${error.message}`);
    }
  }

  /**
   * Queries quizzes with filter flags.
   */
  public async queryQuizzes(filters: {
    subjectId?: string;
    moduleType?: AssessmentModuleType;
    status?: 'draft' | 'published' | 'closed';
  }): Promise<QuizEntity[]> {
    try {
      let query = 'SELECT * FROM quizzes WHERE 1=1';
      const bindings: unknown[] = [];

      if (filters.subjectId) {
        query += ' AND subject_id = ?';
        bindings.push(filters.subjectId);
      }
      if (filters.moduleType) {
        query += ' AND module_type = ?';
        bindings.push(filters.moduleType);
      }
      if (filters.status) {
        query += ' AND status = ?';
        bindings.push(filters.status);
      }

      query += ' ORDER BY created_at DESC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRowToQuiz(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed querying quizzes: ${error.message}`);
    }
  }

  private mapRowToQuiz(row: Record<string, unknown>): QuizEntity {
    return {
      id: row.id as string,
      title: row.title as string,
      description: (row.description as string) || null,
      creatorId: (row.creator_id as string) || null,
      subjectId: (row.subject_id as string) || null,
      platformId: (row.platform_id as string) || null,
      moduleType: row.module_type as AssessmentModuleType,
      durationMinutes: Number(row.duration_minutes || 30),
      totalMarks: Number(row.total_marks || 100),
      passMarks: Number(row.pass_marks || 40),
      shuffleQuestions: Number(row.shuffle_questions) === 1,
      showInstantResults: Number(row.show_instant_results) === 1,
      status: row.status as 'draft' | 'published' | 'closed',
      startAt: (row.start_at as string) || null,
      endAt: (row.end_at as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
