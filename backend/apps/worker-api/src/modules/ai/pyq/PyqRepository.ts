// src/modules/ai/pyq/PyqRepository.ts
import { PyqQueryDto } from './PyqQuery.dto';
import type { LoggerService } from '../../../lib/logger/logger.service';

export interface PYQRecord {
  id: string;
  subject: string;
  branch?: string;
  semester?: string;
  university?: string;
  year: number;
  examType: string;
  difficulty: string;
  question: string;
  marks: number;
  topic?: string;
  modelAnswer?: string;
  frequency: number; // how many times this question appeared
  createdAt: string;
  updatedAt: string;
}

export interface PYQInsertRecord {
  subject: string;
  branch?: string;
  semester?: string;
  university?: string;
  year: number;
  examType: string;
  difficulty: string;
  question: string;
  marks: number;
  topic?: string;
  modelAnswer?: string;
}

/**
 * Repository for Previous Year Questions (PYQ) using Cloudflare D1.
 * Provides CRUD operations with rich filtering support.
 */
export class PyqRepository {
  constructor(
    private readonly logger: LoggerService,
    private readonly db: any, // Cloudflare D1 binding
  ) {}

  /**
   * Find PYQs matching the provided query filters.
   */
  async findByQuery(query: PyqQueryDto): Promise<PYQRecord[]> {
    if (!this.db) {
      this.logger.warn('PyqRepository: D1Database not bound. Returning empty list.');
      return [];
    }

    try {
      const conditions: string[] = ['1=1'];
      const params: (string | number)[] = [];

      if (query.subject) {
        conditions.push('subject = ?');
        params.push(query.subject);
      }
      if (query.branch) {
        conditions.push('branch = ?');
        params.push(query.branch);
      }
      if (query.semester) {
        conditions.push('semester = ?');
        params.push(query.semester);
      }
      if (query.university) {
        conditions.push('university = ?');
        params.push(query.university);
      }
      if (query.examType) {
        conditions.push('exam_type = ?');
        params.push(query.examType);
      }
      if (query.difficulty && query.difficulty !== 'all') {
        conditions.push('difficulty = ?');
        params.push(query.difficulty);
      }
      if (query.fromYear) {
        conditions.push('year >= ?');
        params.push(query.fromYear);
      }
      if (query.toYear) {
        conditions.push('year <= ?');
        params.push(query.toYear);
      }
      if (query.marks) {
        conditions.push('marks = ?');
        params.push(query.marks);
      }

      const whereClause = conditions.join(' AND ');
      const limit = query.limit ?? 20;

      const sql = `
        SELECT id, subject, branch, semester, university, year, exam_type as examType,
               difficulty, question, marks, topic, model_answer as modelAnswer,
               frequency, created_at as createdAt, updated_at as updatedAt
        FROM pyq_questions
        WHERE ${whereClause}
        ORDER BY frequency DESC, year DESC
        LIMIT ?
      `;

      params.push(limit);

      const result = await this.db.prepare(sql).bind(...params).all();
      return result.results as PYQRecord[];
    } catch (error) {
      this.logger.error('PyqRepository.findByQuery failed', { error, query });
      throw error;
    }
  }

  /**
   * Find a single PYQ by its ID.
   */
  async findById(id: string): Promise<PYQRecord | null> {
    if (!this.db) {
      this.logger.warn('PyqRepository: D1Database not bound.');
      return null;
    }

    try {
      const result = await this.db
        .prepare(
          `SELECT id, subject, branch, semester, university, year, exam_type as examType,
                  difficulty, question, marks, topic, model_answer as modelAnswer,
                  frequency, created_at as createdAt, updated_at as updatedAt
           FROM pyq_questions WHERE id = ?`,
        )
        .bind(id)
        .first();
      return result as PYQRecord | null;
    } catch (error) {
      this.logger.error('PyqRepository.findById failed', { error, id });
      throw error;
    }
  }

  /**
   * Insert a new PYQ record into the database.
   */
  async insert(record: PYQInsertRecord): Promise<string> {
    if (!this.db) {
      throw new Error('Database connection is not configured.');
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO pyq_questions
             (id, subject, branch, semester, university, year, exam_type, difficulty,
              question, marks, topic, model_answer, frequency, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .bind(
          id,
          record.subject,
          record.branch ?? null,
          record.semester ?? null,
          record.university ?? null,
          record.year,
          record.examType,
          record.difficulty,
          record.question,
          record.marks,
          record.topic ?? null,
          record.modelAnswer ?? null,
          now,
          now,
        )
        .run();

      this.logger.info('PyqRepository: inserted new PYQ', { id, subject: record.subject });
      return id;
    } catch (error) {
      this.logger.error('PyqRepository.insert failed', { error, record });
      throw error;
    }
  }

  /**
   * Update the model answer for an existing PYQ.
   */
  async updateModelAnswer(id: string, modelAnswer: string): Promise<void> {
    if (!this.db) return;
    try {
      await this.db
        .prepare(`UPDATE pyq_questions SET model_answer = ?, updated_at = ? WHERE id = ?`)
        .bind(modelAnswer, new Date().toISOString(), id)
        .run();
    } catch (error) {
      this.logger.error('PyqRepository.updateModelAnswer failed', { error, id });
      throw error;
    }
  }

  /**
   * Increment the frequency counter for a question.
   */
  async incrementFrequency(id: string): Promise<void> {
    if (!this.db) return;
    try {
      await this.db
        .prepare(`UPDATE pyq_questions SET frequency = frequency + 1, updated_at = ? WHERE id = ?`)
        .bind(new Date().toISOString(), id)
        .run();
    } catch (error) {
      this.logger.error('PyqRepository.incrementFrequency failed', { error, id });
      throw error;
    }
  }

  /**
   * Delete a PYQ record.
   */
  async delete(id: string): Promise<void> {
    if (!this.db) return;
    try {
      await this.db
        .prepare('DELETE FROM pyq_questions WHERE id = ?')
        .bind(id)
        .run();
      this.logger.info('PyqRepository: deleted PYQ', { id });
    } catch (error) {
      this.logger.error('PyqRepository.delete failed', { error, id });
      throw error;
    }
  }

  /**
   * Get analytics data: most frequently appearing questions in a subject.
   */
  async getTopFrequent(subject: string, limit = 10): Promise<PYQRecord[]> {
    if (!this.db) return [];
    try {
      const result = await this.db
        .prepare(
          `SELECT id, subject, branch, semester, university, year, exam_type as examType,
                  difficulty, question, marks, topic, model_answer as modelAnswer,
                  frequency, created_at as createdAt, updated_at as updatedAt
           FROM pyq_questions
           WHERE subject = ?
           ORDER BY frequency DESC
           LIMIT ?`,
        )
        .bind(subject, limit)
        .all();
      return result.results as PYQRecord[];
    } catch (error) {
      this.logger.error('PyqRepository.getTopFrequent failed', { error, subject });
      throw error;
    }
  }
}
