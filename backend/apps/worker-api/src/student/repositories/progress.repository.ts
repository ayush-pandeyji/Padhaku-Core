import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { StudentProgressEntity } from '../types/student.types';

export class ProgressRepository extends BaseRepository<
  StudentProgressEntity,
  { resourceName: string; resourceType: string },
  Partial<StudentProgressEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_progress');
  }

  public async upsertProgress(
    studentId: string,
    data: {
      subjectId?: string | null;
      topicId?: string | null;
      resourceType: StudentProgressEntity['resourceType'];
      resourceName: string;
      completedItems?: number;
      totalItems?: number;
      masteryScore?: number;
    },
  ): Promise<StudentProgressEntity> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    try {
      await this.db
        .prepare(
          `INSERT INTO student_progress
           (id, student_id, subject_id, topic_id, resource_type, resource_name,
            completed_items, total_items, mastery_score, last_studied_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(student_id, resource_type, COALESCE(subject_id,''), COALESCE(topic_id,''))
           DO UPDATE SET
             completed_items = COALESCE(excluded.completed_items, student_progress.completed_items),
             total_items = COALESCE(excluded.total_items, student_progress.total_items),
             mastery_score = COALESCE(excluded.mastery_score, student_progress.mastery_score),
             last_studied_at = excluded.last_studied_at,
             updated_at = excluded.updated_at`,
        )
        .bind(
          id,
          studentId,
          data.subjectId ?? null,
          data.topicId ?? null,
          data.resourceType,
          data.resourceName,
          data.completedItems ?? 0,
          data.totalItems ?? 1,
          data.masteryScore ?? 0,
          now,
          now,
          now,
        )
        .run();

      const saved = await this.getProgressByResource(
        studentId,
        data.resourceType,
        data.subjectId,
        data.topicId,
      );
      return saved!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed upserting progress: ${error.message}`);
    }
  }

  public async listProgress(
    studentId: string,
    resourceType?: StudentProgressEntity['resourceType'],
  ): Promise<StudentProgressEntity[]> {
    try {
      let query = 'SELECT * FROM student_progress WHERE student_id = ?';
      const bindings: unknown[] = [studentId];

      if (resourceType) {
        query += ' AND resource_type = ?';
        bindings.push(resourceType);
      }

      query += ' ORDER BY mastery_score DESC, updated_at DESC';

      const { results } = await this.db
        .prepare(query)
        .bind(...bindings)
        .all<Record<string, unknown>>();
      return (results ?? []).map((r) => this.mapRow(r));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing progress: ${error.message}`);
    }
  }

  public async getProgressByResource(
    studentId: string,
    resourceType: string,
    subjectId?: string | null,
    topicId?: string | null,
  ): Promise<StudentProgressEntity | null> {
    try {
      const row = await this.db
        .prepare(
          `SELECT * FROM student_progress
           WHERE student_id = ?
             AND resource_type = ?
             AND COALESCE(subject_id,'') = ?
             AND COALESCE(topic_id,'') = ?`,
        )
        .bind(studentId, resourceType, subjectId ?? '', topicId ?? '')
        .first<Record<string, unknown>>();

      return row ? this.mapRow(row) : null;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching progress by resource: ${error.message}`);
    }
  }

  public async getStrongTopics(studentId: string, limit = 5): Promise<StudentProgressEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT * FROM student_progress
           WHERE student_id = ? AND mastery_score >= 70
           ORDER BY mastery_score DESC LIMIT ?`,
        )
        .bind(studentId, limit)
        .all<Record<string, unknown>>();
      return (results ?? []).map((r) => this.mapRow(r));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching strong topics: ${error.message}`);
    }
  }

  public async getWeakTopics(studentId: string, limit = 5): Promise<StudentProgressEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT * FROM student_progress
           WHERE student_id = ? AND mastery_score < 50
           ORDER BY mastery_score ASC LIMIT ?`,
        )
        .bind(studentId, limit)
        .all<Record<string, unknown>>();
      return (results ?? []).map((r) => this.mapRow(r));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching weak topics: ${error.message}`);
    }
  }

  private mapRow(row: Record<string, unknown>): StudentProgressEntity {
    return {
      id: row.id as string,
      studentId: row.student_id as string,
      subjectId: (row.subject_id as string) ?? null,
      topicId: (row.topic_id as string) ?? null,
      resourceType: row.resource_type as StudentProgressEntity['resourceType'],
      resourceName: row.resource_name as string,
      completedItems: Number(row.completed_items ?? 0),
      totalItems: Number(row.total_items ?? 1),
      masteryScore: Number(row.mastery_score ?? 0),
      lastStudiedAt: (row.last_studied_at as string) ?? null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
