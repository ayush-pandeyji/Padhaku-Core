import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  QuestionDifficulty,
  QuestionOptionEntity,
  QuestionStatus,
  QuestionType,
  QuizQuestionEntity,
} from '../types/assessment.types';

export class QuestionRepository extends BaseRepository<
  QuizQuestionEntity,
  {
    questionBody: string;
    questionType: QuestionType;
    quizId?: string | null;
    subjectId?: string | null;
    topicId?: string | null;
    difficulty?: QuestionDifficulty;
    marks?: number;
    negativeMarks?: number;
    solutionExplanation?: string | null;
  },
  Partial<QuizQuestionEntity>
> {
  constructor(db: D1Database) {
    super(db, 'quiz_questions');
  }

  /**
   * Creates a new question along with its answer option choices.
   */
  public async createQuestion(data: {
    questionBody: string;
    questionType: QuestionType;
    quizId?: string | null;
    subjectId?: string | null;
    topicId?: string | null;
    difficulty?: QuestionDifficulty;
    marks?: number;
    negativeMarks?: number;
    solutionExplanation?: string | null;
    source?: string;
    status?: QuestionStatus;
    options?: Array<{ optionText: string; isCorrect: boolean; explanation?: string }>;
  }): Promise<QuizQuestionEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO quiz_questions 
           (id, quiz_id, subject_id, topic_id, question_type, question_body, solution_explanation, difficulty, marks, negative_marks, source, status, version, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .bind(
          id,
          data.quizId || null,
          data.subjectId || null,
          data.topicId || null,
          data.questionType,
          data.questionBody,
          data.solutionExplanation || null,
          data.difficulty || 'medium',
          data.marks ?? 4,
          data.negativeMarks ?? 1,
          data.source || 'teacher',
          data.status || 'approved',
          now,
          now,
        )
        .run();

      // Insert option choices if provided
      if (data.options && data.options.length > 0) {
        for (let i = 0; i < data.options.length; i++) {
          const opt = data.options[i];
          const optId = crypto.randomUUID();
          await this.db
            .prepare(
              'INSERT INTO question_options (id, question_id, option_text, is_correct, explanation, order_index) VALUES (?, ?, ?, ?, ?, ?)',
            )
            .bind(optId, id, opt.optionText, opt.isCorrect ? 1 : 0, opt.explanation || null, i)
            .run();
        }
      }

      const created = await this.findQuestionById(id);
      if (!created) {
        throw new Error('Question creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create question: ${error.message}`);
    }
  }

  /**
   * Finds a question by ID with all option choices attached.
   */
  public async findQuestionById(id: string): Promise<QuizQuestionEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM quiz_questions WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const question = this.mapRowToQuestion(row);
      const options = await this.findOptionsByQuestionId(id);

      return { ...question, options };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch question '${id}': ${error.message}`);
    }
  }

  /**
   * Queries questions with multi-parameter filter matching.
   */
  public async queryQuestions(filters: {
    quizId?: string;
    subjectId?: string;
    questionType?: QuestionType;
    difficulty?: QuestionDifficulty;
    status?: QuestionStatus;
  }): Promise<QuizQuestionEntity[]> {
    try {
      let query = 'SELECT * FROM quiz_questions WHERE 1=1';
      const bindings: unknown[] = [];

      if (filters.quizId) {
        query += ' AND quiz_id = ?';
        bindings.push(filters.quizId);
      }
      if (filters.subjectId) {
        query += ' AND subject_id = ?';
        bindings.push(filters.subjectId);
      }
      if (filters.questionType) {
        query += ' AND question_type = ?';
        bindings.push(filters.questionType);
      }
      if (filters.difficulty) {
        query += ' AND difficulty = ?';
        bindings.push(filters.difficulty);
      }
      if (filters.status) {
        query += ' AND status = ?';
        bindings.push(filters.status);
      }

      query += ' ORDER BY created_at DESC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      const questions: QuizQuestionEntity[] = [];
      for (const row of results || []) {
        const q = this.mapRowToQuestion(row);
        const options = await this.findOptionsByQuestionId(q.id);
        questions.push({ ...q, options });
      }

      return questions;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to query questions: ${error.message}`);
    }
  }

  /**
   * Updates an existing question's statement and increments version counter.
   */
  public async updateQuestion(
    id: string,
    data: {
      questionBody?: string;
      solutionExplanation?: string | null;
      difficulty?: QuestionDifficulty;
      marks?: number;
      negativeMarks?: number;
      status?: QuestionStatus;
    },
  ): Promise<QuizQuestionEntity | null> {
    const now = new Date().toISOString();
    try {
      const current = await this.findQuestionById(id);
      if (!current) return null;

      const newVersion = current.version + 1;
      const updates: string[] = ['version = ?', 'updated_at = ?'];
      const bindings: unknown[] = [newVersion, now];

      if (data.questionBody !== undefined) {
        updates.push('question_body = ?');
        bindings.push(data.questionBody);
      }
      if (data.solutionExplanation !== undefined) {
        updates.push('solution_explanation = ?');
        bindings.push(data.solutionExplanation);
      }
      if (data.difficulty !== undefined) {
        updates.push('difficulty = ?');
        bindings.push(data.difficulty);
      }
      if (data.marks !== undefined) {
        updates.push('marks = ?');
        bindings.push(data.marks);
      }
      if (data.negativeMarks !== undefined) {
        updates.push('negative_marks = ?');
        bindings.push(data.negativeMarks);
      }
      if (data.status !== undefined) {
        updates.push('status = ?');
        bindings.push(data.status);
      }

      bindings.push(id);

      await this.db
        .prepare(`UPDATE quiz_questions SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...bindings)
        .run();

      return await this.findQuestionById(id);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed updating question '${id}': ${error.message}`);
    }
  }

  /**
   * Deletes a question and cascading option choices.
   */
  public async deleteQuestion(id: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('DELETE FROM quiz_questions WHERE id = ?')
        .bind(id)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting question '${id}': ${error.message}`);
    }
  }

  private async findOptionsByQuestionId(questionId: string): Promise<QuestionOptionEntity[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC')
      .bind(questionId)
      .all<Record<string, unknown>>();

    return (results || []).map((row) => ({
      id: row.id as string,
      questionId: row.question_id as string,
      optionText: row.option_text as string,
      isCorrect: Number(row.is_correct) === 1,
      explanation: (row.explanation as string) || null,
      orderIndex: Number(row.order_index || 0),
    }));
  }

  private mapRowToQuestion(row: Record<string, unknown>): QuizQuestionEntity {
    return {
      id: row.id as string,
      quizId: (row.quiz_id as string) || null,
      subjectId: (row.subject_id as string) || null,
      topicId: (row.topic_id as string) || null,
      questionType: row.question_type as QuestionType,
      questionBody: row.question_body as string,
      solutionExplanation: (row.solution_explanation as string) || null,
      difficulty: row.difficulty as QuestionDifficulty,
      marks: Number(row.marks || 4),
      negativeMarks: Number(row.negative_marks || 1),
      source: row.source as string,
      status: row.status as QuestionStatus,
      version: Number(row.version || 1),
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
