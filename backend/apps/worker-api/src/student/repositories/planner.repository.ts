import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { BookmarkEntity, CertificateEntity, PlannerGoalEntity } from '../types/student.types';

export class PlannerRepository extends BaseRepository<
  PlannerGoalEntity,
  { title: string; targetDate: string },
  Partial<PlannerGoalEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_planner_goals');
  }

  // --- 1. Study Planner & Goals ---
  public async createGoal(data: {
    studentId: string;
    title: string;
    description?: string | null;
    planType?: 'daily' | 'weekly' | 'monthly' | 'exam_countdown';
    targetDate: string;
    reminderAt?: string | null;
  }): Promise<PlannerGoalEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO student_planner_goals
           (id, student_id, title, description, plan_type, target_date, is_completed, reminder_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
        )
        .bind(
          id,
          data.studentId,
          data.title,
          data.description || null,
          data.planType || 'daily',
          data.targetDate,
          data.reminderAt || null,
          now,
        )
        .run();

      return {
        id,
        studentId: data.studentId,
        title: data.title,
        description: data.description || null,
        planType: data.planType || 'daily',
        targetDate: data.targetDate,
        isCompleted: false,
        reminderAt: data.reminderAt || null,
        createdAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating study planner goal: ${error.message}`);
    }
  }

  public async listGoals(studentId: string, planType?: string): Promise<PlannerGoalEntity[]> {
    try {
      let query = 'SELECT * FROM student_planner_goals WHERE student_id = ?';
      const bindings: unknown[] = [studentId];

      if (planType) {
        query += ' AND plan_type = ?';
        bindings.push(planType);
      }

      query += ' ORDER BY target_date ASC';

      const { results } = await this.db
        .prepare(query)
        .bind(...bindings)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        studentId: row.student_id as string,
        title: row.title as string,
        description: (row.description as string) || null,
        planType: row.plan_type as 'daily' | 'weekly' | 'monthly' | 'exam_countdown',
        targetDate: row.target_date as string,
        isCompleted: Number(row.is_completed) === 1,
        reminderAt: (row.reminder_at as string) || null,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed querying planner goals: ${error.message}`);
    }
  }

  // --- 2. Bookmarks ---
  public async addBookmark(
    studentId: string,
    resourceType: BookmarkEntity['resourceType'],
    resourceId: string,
  ): Promise<BookmarkEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO student_bookmarks (id, student_id, resource_type, resource_id, created_at)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(student_id, resource_type, resource_id) DO NOTHING`,
        )
        .bind(id, studentId, resourceType, resourceId, now)
        .run();

      return { id, studentId, resourceType, resourceId, createdAt: now };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed bookmarking resource: ${error.message}`);
    }
  }

  public async removeBookmark(
    studentId: string,
    resourceType: string,
    resourceId: string,
  ): Promise<boolean> {
    try {
      const result = await this.db
        .prepare(
          'DELETE FROM student_bookmarks WHERE student_id = ? AND resource_type = ? AND resource_id = ?',
        )
        .bind(studentId, resourceType, resourceId)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed removing bookmark: ${error.message}`);
    }
  }

  public async listBookmarks(studentId: string, resourceType?: string): Promise<BookmarkEntity[]> {
    try {
      let query = 'SELECT * FROM student_bookmarks WHERE student_id = ?';
      const bindings: unknown[] = [studentId];

      if (resourceType) {
        query += ' AND resource_type = ?';
        bindings.push(resourceType);
      }

      query += ' ORDER BY created_at DESC';

      const { results } = await this.db
        .prepare(query)
        .bind(...bindings)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        studentId: row.student_id as string,
        resourceType: row.resource_type as BookmarkEntity['resourceType'],
        resourceId: row.resource_id as string,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing bookmarks: ${error.message}`);
    }
  }

  // --- 3. Certificates ---
  public async createCertificate(data: {
    studentId: string;
    certificateType: CertificateEntity['certificateType'];
    title: string;
    issuer?: string;
  }): Promise<CertificateEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const verificationCode = `CERT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    try {
      await this.db
        .prepare(
          `INSERT INTO student_certificates (id, student_id, certificate_type, title, issuer, verification_code, issued_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.studentId,
          data.certificateType,
          data.title,
          data.issuer || 'Padhaku Core',
          verificationCode,
          now,
        )
        .run();

      return {
        id,
        studentId: data.studentId,
        certificateType: data.certificateType,
        title: data.title,
        issuer: data.issuer || 'Padhaku Core',
        verificationCode,
        issuedAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed issuing certificate: ${error.message}`);
    }
  }

  public async listCertificates(studentId: string): Promise<CertificateEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM student_certificates WHERE student_id = ? ORDER BY issued_at DESC')
        .bind(studentId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        studentId: row.student_id as string,
        certificateType: row.certificate_type as CertificateEntity['certificateType'],
        title: row.title as string,
        issuer: row.issuer as string,
        verificationCode: row.verification_code as string,
        issuedAt: row.issued_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing certificates: ${error.message}`);
    }
  }
}
