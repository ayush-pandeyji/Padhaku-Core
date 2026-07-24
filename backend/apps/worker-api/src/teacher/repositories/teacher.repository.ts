import { toCamelCase, toSnakeCase } from '../../lib/db/query.utils';
import { DatabaseError, NotFoundError } from '../../types/errors.types';
import type {
  CreateClassMappingInput,
  CreateCommunicationInput,
  CreateNoteInput,
  CreateTeacherCalendarEventInput,
  CreateTeacherFileInput,
  NoteEntity,
  TeacherCalendarEventEntity,
  TeacherClassEntity,
  TeacherCommunicationEntity,
  TeacherFileEntity,
  TeacherNotificationEntity,
  TeacherProfileEntity,
  TeacherSettingsEntity,
  UpdateNoteInput,
} from '../types/teacher.types';

export class TeacherRepository {
  constructor(private readonly db: D1Database) {}

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Teacher Profile & Settings
  // ─────────────────────────────────────────────────────────────────────────────

  public async getProfile(userId: string): Promise<TeacherProfileEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM teachers WHERE user_id = ?')
        .bind(userId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        userId: row.user_id as string,
        institutionName: (row.institution_name as string) || null,
        qualification: (row.qualification as string) || null,
        bio: (row.bio as string) || null,
        verificationStatus: row.verification_status as TeacherProfileEntity['verificationStatus'],
        contentCount: Number(row.content_count || 0),
        isPublic: Number(row.is_public) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching teacher profile '${userId}': ${error.message}`);
    }
  }

  public async saveProfile(
    userId: string,
    data: Partial<TeacherProfileEntity>,
  ): Promise<TeacherProfileEntity> {
    const now = new Date().toISOString();
    const existing = await this.getProfile(userId);

    try {
      await this.db
        .prepare(
          `INSERT INTO teachers
           (user_id, institution_name, qualification, bio, verification_status, content_count, is_public, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET
             institution_name = COALESCE(excluded.institution_name, teachers.institution_name),
             qualification = COALESCE(excluded.qualification, teachers.qualification),
             bio = COALESCE(excluded.bio, teachers.bio),
             verification_status = COALESCE(excluded.verification_status, teachers.verification_status),
             content_count = COALESCE(excluded.content_count, teachers.content_count),
             is_public = COALESCE(excluded.is_public, teachers.is_public),
             updated_at = excluded.updated_at`,
        )
        .bind(
          userId,
          data.institutionName !== undefined
            ? data.institutionName
            : existing?.institutionName || null,
          data.qualification !== undefined ? data.qualification : existing?.qualification || null,
          data.bio !== undefined ? data.bio : existing?.bio || null,
          data.verificationStatus || existing?.verificationStatus || 'unverified',
          data.contentCount !== undefined ? data.contentCount : existing?.contentCount || 0,
          data.isPublic === false ? 0 : 1,
          existing?.createdAt || now,
          now,
        )
        .run();

      const saved = await this.getProfile(userId);
      if (!saved) throw new Error('Profile save verification failed.');
      return saved;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving teacher profile: ${error.message}`);
    }
  }

  public async getSettings(teacherId: string): Promise<TeacherSettingsEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM teacher_settings WHERE teacher_id = ?')
        .bind(teacherId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        teacherId: row.teacher_id as string,
        theme: (row.theme as string) || 'system',
        language: (row.language as string) || 'en',
        notificationEmail: Number(row.notification_email) === 1,
        notificationPush: Number(row.notification_push) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching teacher settings: ${error.message}`);
    }
  }

  public async saveSettings(
    teacherId: string,
    data: Partial<TeacherSettingsEntity>,
  ): Promise<TeacherSettingsEntity> {
    const now = new Date().toISOString();
    const existing = await this.getSettings(teacherId);

    try {
      await this.db
        .prepare(
          `INSERT INTO teacher_settings
           (teacher_id, theme, language, notification_email, notification_push, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(teacher_id) DO UPDATE SET
             theme = COALESCE(excluded.theme, teacher_settings.theme),
             language = COALESCE(excluded.language, teacher_settings.language),
             notification_email = COALESCE(excluded.notification_email, teacher_settings.notification_email),
             notification_push = COALESCE(excluded.notification_push, teacher_settings.notification_push),
             updated_at = excluded.updated_at`,
        )
        .bind(
          teacherId,
          data.theme || existing?.theme || 'system',
          data.language || existing?.language || 'en',
          data.notificationEmail === false ? 0 : 1,
          data.notificationPush === false ? 0 : 1,
          existing?.createdAt || now,
          now,
        )
        .run();

      const saved = await this.getSettings(teacherId);
      if (!saved) throw new Error('Settings save verification failed.');
      return saved;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving teacher settings: ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Academic & Class Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listClasses(teacherId: string): Promise<TeacherClassEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM teacher_classes WHERE teacher_id = ? AND is_active = 1')
        .bind(teacherId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        teacherId: row.teacher_id as string,
        collegeId: (row.college_id as string) || null,
        departmentId: (row.department_id as string) || null,
        branchId: (row.branch_id as string) || null,
        semesterId: (row.semester_id as string) || null,
        subjectId: row.subject_id as string,
        batchYear: Number(row.batch_year),
        isActive: Number(row.is_active) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve teacher class mappings: ${error.message}`);
    }
  }

  public async addClassMapping(
    teacherId: string,
    data: CreateClassMappingInput,
  ): Promise<TeacherClassEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO teacher_classes
           (id, teacher_id, college_id, department_id, branch_id, semester_id, subject_id, batch_year, is_active, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .bind(
          id,
          teacherId,
          data.collegeId || null,
          data.departmentId || null,
          data.branchId || null,
          data.semesterId || null,
          data.subjectId,
          data.batchYear,
          now,
          now,
        )
        .run();

      const created = await this.getClassMapping(id);
      if (!created) throw new Error('Class mapping creation verification failed.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to map teacher class: ${error.message}`);
    }
  }

  public async getClassMapping(id: string): Promise<TeacherClassEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM teacher_classes WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        id: row.id as string,
        teacherId: row.teacher_id as string,
        collegeId: (row.college_id as string) || null,
        departmentId: (row.department_id as string) || null,
        branchId: (row.branch_id as string) || null,
        semesterId: (row.semester_id as string) || null,
        subjectId: row.subject_id as string,
        batchYear: Number(row.batch_year),
        isActive: Number(row.is_active) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching class mapping '${id}': ${error.message}`);
    }
  }

  public async removeClassMapping(id: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('UPDATE teacher_classes SET is_active = 0, updated_at = ? WHERE id = ?')
        .bind(new Date().toISOString(), id)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to deactivate class mapping '${id}': ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 3. Student Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listStudents(
    teacherId: string,
    filters?: { subjectId?: string; batchYear?: number },
  ): Promise<Record<string, unknown>[]> {
    try {
      const classes = await this.listClasses(teacherId);
      if (classes.length === 0) return [];

      let query = `
        SELECT u.id, u.full_name, u.email, sap.batch_year, sap.enrollment_number, 
               c.name as college_name, d.name as department_name, b.name as branch_name, s.name as semester_name
        FROM users u
        JOIN student_academic_profiles sap ON u.id = sap.user_id
        LEFT JOIN colleges c ON sap.college_id = c.id
        LEFT JOIN departments d ON sap.department_id = d.id
        LEFT JOIN branches b ON sap.branch_id = b.id
        LEFT JOIN semesters s ON sap.semester_id = s.id
        WHERE u.status = 'active' AND (
      `;

      const conditions: string[] = [];
      const params: unknown[] = [];

      for (const cls of classes) {
        if (filters?.subjectId && cls.subjectId !== filters.subjectId) continue;
        if (filters?.batchYear && cls.batchYear !== filters.batchYear) continue;

        let clsCond = '(sap.batch_year = ?';
        params.push(cls.batchYear);

        if (cls.collegeId) {
          clsCond += ' AND sap.college_id = ?';
          params.push(cls.collegeId);
        }
        if (cls.departmentId) {
          clsCond += ' AND sap.department_id = ?';
          params.push(cls.departmentId);
        }
        if (cls.branchId) {
          clsCond += ' AND sap.branch_id = ?';
          params.push(cls.branchId);
        }
        if (cls.semesterId) {
          clsCond += ' AND sap.semester_id = ?';
          params.push(cls.semesterId);
        }
        clsCond += ')';
        conditions.push(clsCond);
      }

      if (conditions.length === 0) return [];

      query += `${conditions.join(' OR ')})`;

      const { results } = await this.db
        .prepare(query)
        .bind(...params)
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve student listing: ${error.message}`);
    }
  }

  public async getStudentDetail(studentId: string): Promise<Record<string, unknown> | null> {
    try {
      const student = await this.db
        .prepare(
          `SELECT u.id, u.full_name, u.email, u.phone, u.avatar_url,
                  sap.batch_year, sap.enrollment_number, sap.academic_status,
                  c.name as college_name, d.name as department_name, b.name as branch_name, s.name as semester_name
           FROM users u
           JOIN student_academic_profiles sap ON u.id = sap.user_id
           LEFT JOIN colleges c ON sap.college_id = c.id
           LEFT JOIN departments d ON sap.department_id = d.id
           LEFT JOIN branches b ON sap.branch_id = b.id
           LEFT JOIN semesters s ON sap.semester_id = s.id
           WHERE u.id = ?`,
        )
        .bind(studentId)
        .first<Record<string, unknown>>();

      if (!student) return null;

      const { results: quizResults } = await this.db
        .prepare(
          `SELECT q.title as quiz_title, qr.score, qr.total_marks, qr.accuracy_percentage, qr.created_at
           FROM quiz_results qr
           JOIN quizzes q ON qr.quiz_id = q.id
           WHERE qr.student_id = ?
           ORDER BY qr.created_at DESC`,
        )
        .bind(studentId)
        .all<Record<string, unknown>>();

      const { results: submissions } = await this.db
        .prepare(
          `SELECT a.title as assignment_title, asub.status, asub.score, asub.evaluated_at
           FROM assignment_submissions asub
           JOIN assignments a ON asub.assignment_id = a.id
           WHERE asub.student_id = ?
           ORDER BY asub.submitted_at DESC`,
        )
        .bind(studentId)
        .all<Record<string, unknown>>();

      return {
        profile: toCamelCase(student),
        quizHistory: (quizResults || []).map((row) => toCamelCase(row)),
        assignmentHistory: (submissions || []).map((row) => toCamelCase(row)),
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed fetching student details for '${studentId}': ${error.message}`,
      );
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 4. Notes Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listNotes(authorId: string): Promise<NoteEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM notes WHERE author_id = ? AND deleted_at IS NULL ORDER BY created_at DESC',
        )
        .bind(authorId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRowToNote(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing notes: ${error.message}`);
    }
  }

  public async getNote(id: string): Promise<NoteEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM notes WHERE id = ? AND deleted_at IS NULL')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToNote(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching note '${id}': ${error.message}`);
    }
  }

  public async createNote(authorId: string, data: CreateNoteInput): Promise<NoteEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO notes
           (id, title, slug, subject_id, topic_id, author_id, content_markdown, estimated_read_minutes, status, product_id, version, published_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        )
        .bind(
          id,
          data.title,
          data.slug,
          data.subjectId,
          data.topicId || null,
          authorId,
          data.contentMarkdown,
          data.estimatedReadMinutes || 5,
          data.status || 'draft',
          data.productId || 'PORTAL',
          data.status === 'published' ? now : null,
          now,
          now,
        )
        .run();

      const created = await this.getNote(id);
      if (!created) throw new Error('Note creation verification failed.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating note: ${error.message}`);
    }
  }

  public async updateNote(id: string, data: UpdateNoteInput): Promise<NoteEntity> {
    const now = new Date().toISOString();
    const existing = await this.getNote(id);
    if (!existing) throw new NotFoundError('Note not found.');

    const publishedAt =
      data.status === 'published' && existing.status !== 'published' ? now : existing.publishedAt;

    try {
      await this.db
        .prepare(
          `UPDATE notes SET
             title = COALESCE(?, title),
             slug = COALESCE(?, slug),
             subject_id = COALESCE(?, subject_id),
             topic_id = COALESCE(?, topic_id),
             content_markdown = COALESCE(?, content_markdown),
             estimated_read_minutes = COALESCE(?, estimated_read_minutes),
             status = COALESCE(?, status),
             product_id = COALESCE(?, product_id),
             version = version + 1,
             published_at = ?,
             updated_at = ?
           WHERE id = ? AND deleted_at IS NULL`,
        )
        .bind(
          data.title || null,
          data.slug || null,
          data.subjectId || null,
          data.topicId || null,
          data.contentMarkdown || null,
          data.estimatedReadMinutes || null,
          data.status || null,
          data.productId || null,
          publishedAt,
          now,
          id,
        )
        .run();

      const updated = await this.getNote(id);
      if (!updated) throw new Error('Note update verification failed.');
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed updating note '${id}': ${error.message}`);
    }
  }

  public async deleteNote(id: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare(
          'UPDATE notes SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        )
        .bind(new Date().toISOString(), new Date().toISOString(), id)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting note '${id}': ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 5. Assignment Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listAssignments(teacherId: string): Promise<Record<string, unknown>[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT a.*, s.name as subject_name
           FROM assignments a
           LEFT JOIN subjects s ON a.subject_id = s.id
           WHERE a.creator_id = ?
           ORDER BY a.created_at DESC`,
        )
        .bind(teacherId)
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve teacher assignments: ${error.message}`);
    }
  }

  public async getAssignment(id: string): Promise<Record<string, unknown> | null> {
    try {
      const assignment = await this.db
        .prepare('SELECT * FROM assignments WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!assignment) return null;

      const { results: rubrics } = await this.db
        .prepare(
          'SELECT * FROM assignment_rubrics WHERE assignment_id = ? ORDER BY order_index ASC',
        )
        .bind(id)
        .all<Record<string, unknown>>();

      return {
        ...toCamelCase(assignment),
        rubrics: (rubrics || []).map((r) => toCamelCase(r)),
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed retrieving assignment '${id}': ${error.message}`);
    }
  }

  public async createAssignment(
    teacherId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      const stmts = [
        this.db
          .prepare(
            `INSERT INTO assignments
           (id, title, description, creator_id, subject_id, platform_id, assignment_type, max_marks, pass_marks, due_at, available_from, allow_late_submission, late_penalty_percentage, status, version, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
          )
          .bind(
            id,
            data.title,
            data.description || null,
            teacherId,
            data.subjectId || null,
            data.platformId || null,
            data.assignmentType || 'mixed',
            data.maxMarks || 100,
            data.passMarks || 40,
            data.dueAt,
            data.availableFrom || now,
            data.allowLateSubmission === false ? 0 : 1,
            data.latePenaltyPercentage || 10,
            data.status || 'draft',
            now,
            now,
          ),
      ];

      if (data.rubrics && Array.isArray(data.rubrics)) {
        for (let i = 0; i < data.rubrics.length; i++) {
          const rubric = data.rubrics[i];
          stmts.push(
            this.db
              .prepare(
                `INSERT INTO assignment_rubrics (id, assignment_id, criteria_name, description, max_points, order_index)
               VALUES (?, ?, ?, ?, ?, ?)`,
              )
              .bind(
                crypto.randomUUID(),
                id,
                rubric.criteriaName,
                rubric.description || null,
                rubric.maxPoints,
                rubric.orderIndex || i,
              ),
          );
        }
      }

      await this.db.batch(stmts);
      const created = await this.getAssignment(id);
      if (!created) throw new Error('Failed to verify created assignment.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create assignment: ${error.message}`);
    }
  }

  public async updateAssignment(
    id: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const now = new Date().toISOString();
    const existing = await this.getAssignment(id);
    if (!existing) throw new NotFoundError('Assignment not found.');

    try {
      const stmts = [
        this.db
          .prepare(
            `UPDATE assignments SET
             title = COALESCE(?, title),
             description = COALESCE(?, description),
             subject_id = COALESCE(?, subject_id),
             platform_id = COALESCE(?, platform_id),
             assignment_type = COALESCE(?, assignment_type),
             max_marks = COALESCE(?, max_marks),
             pass_marks = COALESCE(?, pass_marks),
             due_at = COALESCE(?, due_at),
             available_from = COALESCE(?, available_from),
             allow_late_submission = COALESCE(?, allow_late_submission),
             late_penalty_percentage = COALESCE(?, late_penalty_percentage),
             status = COALESCE(?, status),
             version = version + 1,
             updated_at = ?
           WHERE id = ?`,
          )
          .bind(
            data.title || null,
            data.description || null,
            data.subjectId || null,
            data.platformId || null,
            data.assignmentType || null,
            data.maxMarks || null,
            data.passMarks || null,
            data.dueAt || null,
            data.availableFrom || null,
            data.allowLateSubmission !== undefined ? (data.allowLateSubmission ? 1 : 0) : null,
            data.latePenaltyPercentage !== undefined ? data.latePenaltyPercentage : null,
            data.status || null,
            now,
            id,
          ),
      ];

      if (data.rubrics && Array.isArray(data.rubrics)) {
        stmts.push(
          this.db.prepare('DELETE FROM assignment_rubrics WHERE assignment_id = ?').bind(id),
        );
        for (let i = 0; i < data.rubrics.length; i++) {
          const rubric = data.rubrics[i];
          stmts.push(
            this.db
              .prepare(
                `INSERT INTO assignment_rubrics (id, assignment_id, criteria_name, description, max_points, order_index)
               VALUES (?, ?, ?, ?, ?, ?)`,
              )
              .bind(
                crypto.randomUUID(),
                id,
                rubric.criteriaName,
                rubric.description || null,
                rubric.maxPoints,
                rubric.orderIndex || i,
              ),
          );
        }
      }

      await this.db.batch(stmts);
      const updated = await this.getAssignment(id);
      if (!updated) throw new Error('Failed to verify updated assignment.');
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update assignment '${id}': ${error.message}`);
    }
  }

  public async deleteAssignment(id: string): Promise<boolean> {
    try {
      const result = await this.db.prepare('DELETE FROM assignments WHERE id = ?').bind(id).run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting assignment '${id}': ${error.message}`);
    }
  }

  public async publishAssignment(id: string): Promise<Record<string, unknown>> {
    try {
      await this.db
        .prepare("UPDATE assignments SET status = 'published', updated_at = ? WHERE id = ?")
        .bind(new Date().toISOString(), id)
        .run();
      const updated = await this.getAssignment(id);
      if (!updated) throw new Error('Failed to verify published assignment.');
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to publish assignment '${id}': ${error.message}`);
    }
  }

  public async listSubmissions(assignmentId: string): Promise<Record<string, unknown>[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT asub.*, u.full_name as student_name, u.email as student_email
           FROM assignment_submissions asub
           JOIN users u ON asub.student_id = u.id
           WHERE asub.assignment_id = ?
           ORDER BY asub.submitted_at DESC`,
        )
        .bind(assignmentId)
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve assignment submissions: ${error.message}`);
    }
  }

  public async getSubmission(id: string): Promise<Record<string, unknown> | null> {
    try {
      const row = await this.db
        .prepare(
          `SELECT asub.*, u.full_name as student_name, u.email as student_email
           FROM assignment_submissions asub
           JOIN users u ON asub.student_id = u.id
           WHERE asub.id = ?`,
        )
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const { results: rubricScores } = await this.db
        .prepare('SELECT * FROM assignment_submission_rubric_scores WHERE submission_id = ?')
        .bind(id)
        .all<Record<string, unknown>>();

      return {
        ...toCamelCase(row),
        rubricScores: (rubricScores || []).map((r) => toCamelCase(r)),
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve submission '${id}': ${error.message}`);
    }
  }

  public async evaluateSubmission(
    submissionId: string,
    evaluatorId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const now = new Date().toISOString();
    const existing = await this.getSubmission(submissionId);
    if (!existing) throw new NotFoundError('Submission not found.');

    try {
      const stmts = [
        this.db
          .prepare(
            `UPDATE assignment_submissions SET
             score = ?,
             teacher_feedback = ?,
             status = 'graded',
             evaluator_id = ?,
             evaluated_at = ?,
             updated_at = ?
           WHERE id = ?`,
          )
          .bind(data.score, data.teacherFeedback || null, evaluatorId, now, now, submissionId),
      ];

      if (data.rubricScores && Array.isArray(data.rubricScores)) {
        stmts.push(
          this.db
            .prepare('DELETE FROM assignment_submission_rubric_scores WHERE submission_id = ?')
            .bind(submissionId),
        );
        for (const rs of data.rubricScores) {
          stmts.push(
            this.db
              .prepare(
                `INSERT INTO assignment_submission_rubric_scores (id, submission_id, rubric_id, points_awarded, comments)
               VALUES (?, ?, ?, ?, ?)`,
              )
              .bind(
                crypto.randomUUID(),
                submissionId,
                rs.rubricId,
                rs.pointsAwarded,
                rs.comments || null,
              ),
          );
        }
      }

      await this.db.batch(stmts);
      const updated = await this.getSubmission(submissionId);
      if (!updated) throw new Error('Failed to verify evaluated submission.');
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to evaluate submission '${submissionId}': ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 6. Assessment Management
  // ─────────────────────────────────────────────────────────────────────────────

  public async listQuizzes(teacherId: string): Promise<Record<string, unknown>[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT q.*, s.name as subject_name
           FROM quizzes q
           LEFT JOIN subjects s ON q.subject_id = s.id
           WHERE q.creator_id = ?
           ORDER BY q.created_at DESC`,
        )
        .bind(teacherId)
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing quizzes: ${error.message}`);
    }
  }

  public async getQuiz(id: string): Promise<Record<string, unknown> | null> {
    try {
      const quiz = await this.db
        .prepare('SELECT * FROM quizzes WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!quiz) return null;

      const { results: questions } = await this.db
        .prepare(
          `SELECT qq.*
           FROM quiz_questions qq
           WHERE qq.quiz_id = ?
           ORDER BY qq.created_at ASC`,
        )
        .bind(id)
        .all<Record<string, unknown>>();

      const questionsWithOptions = [];
      for (const q of questions || []) {
        const { results: options } = await this.db
          .prepare('SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC')
          .bind(q.id)
          .all<Record<string, unknown>>();
        questionsWithOptions.push({
          ...toCamelCase(q),
          options: (options || []).map((o) => toCamelCase(o)),
        });
      }

      return {
        ...toCamelCase(quiz),
        questions: questionsWithOptions,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching quiz '${id}': ${error.message}`);
    }
  }

  public async createQuiz(
    teacherId: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      const stmts = [
        this.db
          .prepare(
            `INSERT INTO quizzes
           (id, title, description, creator_id, subject_id, platform_id, module_type, duration_minutes, total_marks, pass_marks, shuffle_questions, show_instant_results, status, start_at, end_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            id,
            data.title,
            data.description || null,
            teacherId,
            data.subjectId || null,
            data.platformId || null,
            data.moduleType || 'quiz',
            data.durationMinutes || 30,
            data.totalMarks || 100,
            data.passMarks || 40,
            data.shuffleQuestions === false ? 0 : 1,
            data.showInstantResults === false ? 0 : 1,
            data.status || 'draft',
            data.startAt || null,
            data.endAt || null,
            now,
            now,
          ),
      ];

      if (data.questions && Array.isArray(data.questions)) {
        for (const q of data.questions) {
          const qId = crypto.randomUUID();
          stmts.push(
            this.db
              .prepare(
                `INSERT INTO quiz_questions
               (id, quiz_id, subject_id, topic_id, question_type, question_body, solution_explanation, difficulty, marks, negative_marks, source, status, version, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
              )
              .bind(
                qId,
                id,
                data.subjectId || null,
                q.topicId || null,
                q.questionType || 'single_choice',
                q.questionBody,
                q.solutionExplanation || null,
                q.difficulty || 'medium',
                q.marks || 4,
                q.negativeMarks || 1,
                'teacher',
                'approved',
                now,
                now,
              ),
          );

          if (q.options && Array.isArray(q.options)) {
            for (let i = 0; i < q.options.length; i++) {
              const opt = q.options[i];
              stmts.push(
                this.db
                  .prepare(
                    `INSERT INTO question_options (id, question_id, option_text, is_correct, explanation, order_index)
                   VALUES (?, ?, ?, ?, ?, ?)`,
                  )
                  .bind(
                    crypto.randomUUID(),
                    qId,
                    opt.optionText,
                    opt.isCorrect ? 1 : 0,
                    opt.explanation || null,
                    opt.orderIndex || i,
                  ),
              );
            }
          }
        }
      }

      await this.db.batch(stmts);
      const created = await this.getQuiz(id);
      if (!created) throw new Error('Failed to verify created quiz.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating quiz: ${error.message}`);
    }
  }

  public async updateQuiz(
    id: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const now = new Date().toISOString();
    const existing = await this.getQuiz(id);
    if (!existing) throw new NotFoundError('Quiz not found.');

    try {
      await this.db
        .prepare(
          `UPDATE quizzes SET
             title = COALESCE(?, title),
             description = COALESCE(?, description),
             subject_id = COALESCE(?, subject_id),
             platform_id = COALESCE(?, platform_id),
             module_type = COALESCE(?, module_type),
             duration_minutes = COALESCE(?, duration_minutes),
             total_marks = COALESCE(?, total_marks),
             pass_marks = COALESCE(?, pass_marks),
             shuffle_questions = COALESCE(?, shuffle_questions),
             show_instant_results = COALESCE(?, show_instant_results),
             status = COALESCE(?, status),
             start_at = ?,
             end_at = ?,
             updated_at = ?
           WHERE id = ?`,
        )
        .bind(
          data.title || null,
          data.description || null,
          data.subjectId || null,
          data.platformId || null,
          data.moduleType || null,
          data.durationMinutes || null,
          data.totalMarks || null,
          data.passMarks || null,
          data.shuffleQuestions !== undefined ? (data.shuffleQuestions ? 1 : 0) : null,
          data.showInstantResults !== undefined ? (data.showInstantResults ? 1 : 0) : null,
          data.status || null,
          data.startAt || existing.startAt || null,
          data.endAt || existing.endAt || null,
          now,
          id,
        )
        .run();

      const updated = await this.getQuiz(id);
      if (!updated) throw new Error('Failed to verify updated quiz.');
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update quiz '${id}': ${error.message}`);
    }
  }

  public async deleteQuiz(id: string): Promise<boolean> {
    try {
      const result = await this.db.prepare('DELETE FROM quizzes WHERE id = ?').bind(id).run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting quiz '${id}': ${error.message}`);
    }
  }

  public async listAttempts(quizId: string): Promise<Record<string, unknown>[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT qa.*, u.full_name as student_name, u.email as student_email, qr.score, qr.accuracy_percentage
           FROM quiz_attempts qa
           JOIN users u ON qa.student_id = u.id
           LEFT JOIN quiz_results qr ON qa.id = qr.attempt_id
           WHERE qa.quiz_id = ?
           ORDER BY qa.submitted_at DESC`,
        )
        .bind(quizId)
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to list quiz attempts: ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 7. Question Bank CRUD
  // ─────────────────────────────────────────────────────────────────────────────

  public async listQuestions(filters?: {
    subjectId?: string;
    topicId?: string;
    difficulty?: string;
  }): Promise<Record<string, unknown>[]> {
    try {
      let query = 'SELECT * FROM quiz_questions WHERE quiz_id IS NULL AND status = "approved"';
      const params: unknown[] = [];

      if (filters?.subjectId) {
        query += ' AND subject_id = ?';
        params.push(filters.subjectId);
      }
      if (filters?.topicId) {
        query += ' AND topic_id = ?';
        params.push(filters.topicId);
      }
      if (filters?.difficulty) {
        query += ' AND difficulty = ?';
        params.push(filters.difficulty);
      }

      query += ' ORDER BY created_at DESC';

      const { results } = await this.db
        .prepare(query)
        .bind(...params)
        .all<Record<string, unknown>>();

      const list = [];
      for (const q of results || []) {
        const { results: options } = await this.db
          .prepare('SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC')
          .bind(q.id)
          .all<Record<string, unknown>>();
        list.push({
          ...toCamelCase(q),
          options: (options || []).map((o) => toCamelCase(o)),
        });
      }
      return list;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve bank questions: ${error.message}`);
    }
  }

  public async getQuestion(id: string): Promise<Record<string, unknown> | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM quiz_questions WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const { results: options } = await this.db
        .prepare('SELECT * FROM question_options WHERE question_id = ? ORDER BY order_index ASC')
        .bind(id)
        .all<Record<string, unknown>>();

      return {
        ...toCamelCase(row),
        options: (options || []).map((o) => toCamelCase(o)),
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching question '${id}': ${error.message}`);
    }
  }

  public async createQuestion(data: Record<string, unknown>): Promise<Record<string, unknown>> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      const stmts = [
        this.db
          .prepare(
            `INSERT INTO quiz_questions
           (id, quiz_id, subject_id, topic_id, question_type, question_body, solution_explanation, difficulty, marks, negative_marks, source, status, version, created_at, updated_at)
           VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
          )
          .bind(
            id,
            data.subjectId,
            data.topicId || null,
            data.questionType || 'single_choice',
            data.questionBody,
            data.solutionExplanation || null,
            data.difficulty || 'medium',
            data.marks || 4,
            data.negativeMarks || 1,
            data.source || 'teacher',
            data.status || 'approved',
            now,
            now,
          ),
      ];

      if (data.options && Array.isArray(data.options)) {
        for (let i = 0; i < data.options.length; i++) {
          const opt = data.options[i];
          stmts.push(
            this.db
              .prepare(
                `INSERT INTO question_options (id, question_id, option_text, is_correct, explanation, order_index)
               VALUES (?, ?, ?, ?, ?, ?)`,
              )
              .bind(
                crypto.randomUUID(),
                id,
                opt.optionText,
                opt.isCorrect ? 1 : 0,
                opt.explanation || null,
                opt.orderIndex || i,
              ),
          );
        }
      }

      await this.db.batch(stmts);
      const created = await this.getQuestion(id);
      if (!created) throw new Error('Failed to verify created question.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating bank question: ${error.message}`);
    }
  }

  public async updateQuestion(
    id: string,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const now = new Date().toISOString();
    const existing = await this.getQuestion(id);
    if (!existing) throw new NotFoundError('Question not found.');

    try {
      const stmts = [
        this.db
          .prepare(
            `UPDATE quiz_questions SET
             subject_id = COALESCE(?, subject_id),
             topic_id = COALESCE(?, topic_id),
             question_type = COALESCE(?, question_type),
             question_body = COALESCE(?, question_body),
             solution_explanation = COALESCE(?, solution_explanation),
             difficulty = COALESCE(?, difficulty),
             marks = COALESCE(?, marks),
             negative_marks = COALESCE(?, negative_marks),
             status = COALESCE(?, status),
             version = version + 1,
             updated_at = ?
           WHERE id = ?`,
          )
          .bind(
            data.subjectId || null,
            data.topicId || null,
            data.questionType || null,
            data.questionBody || null,
            data.solutionExplanation || null,
            data.difficulty || null,
            data.marks || null,
            data.negativeMarks || null,
            data.status || null,
            now,
            id,
          ),
      ];

      if (data.options && Array.isArray(data.options)) {
        stmts.push(this.db.prepare('DELETE FROM question_options WHERE question_id = ?').bind(id));
        for (let i = 0; i < data.options.length; i++) {
          const opt = data.options[i];
          stmts.push(
            this.db
              .prepare(
                `INSERT INTO question_options (id, question_id, option_text, is_correct, explanation, order_index)
               VALUES (?, ?, ?, ?, ?, ?)`,
              )
              .bind(
                crypto.randomUUID(),
                id,
                opt.optionText,
                opt.isCorrect ? 1 : 0,
                opt.explanation || null,
                opt.orderIndex || i,
              ),
          );
        }
      }

      await this.db.batch(stmts);
      const updated = await this.getQuestion(id);
      if (!updated) throw new Error('Failed to verify updated question.');
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update question '${id}': ${error.message}`);
    }
  }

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

  // ─────────────────────────────────────────────────────────────────────────────
  // 8. AI Review Queue
  // ─────────────────────────────────────────────────────────────────────────────

  public async listReviewQueue(reviewerId: string): Promise<Record<string, unknown>[]> {
    try {
      const { results } = await this.db
        .prepare(
          `SELECT rq.*, u.full_name as reviewer_name
           FROM review_queue rq
           LEFT JOIN users u ON rq.assigned_reviewer_id = u.id
           WHERE rq.assigned_reviewer_id = ? AND rq.is_active = 1
           ORDER BY rq.created_at ASC`,
        )
        .bind(reviewerId)
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve review queue: ${error.message}`);
    }
  }

  public async updateReviewQueueStatus(
    id: string,
    status: 'approved' | 'rejected' | 'revision_requested',
    feedback?: string,
  ): Promise<Record<string, unknown>> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `UPDATE review_queue SET
             status = ?,
             reviewer_notes = ?,
             updated_at = ?
           WHERE id = ?`,
        )
        .bind(status, feedback || null, now, id)
        .run();

      const item = await this.db
        .prepare('SELECT * FROM review_queue WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!item) throw new NotFoundError('Review item not found.');

      if (item.content_type === 'question' && item.content_id) {
        await this.db
          .prepare('UPDATE quiz_questions SET status = ?, updated_at = ? WHERE id = ?')
          .bind(status === 'approved' ? 'approved' : 'rejected', now, item.content_id)
          .run();
      } else if (item.content_type === 'note' && item.content_id) {
        await this.db
          .prepare('UPDATE notes SET status = ?, updated_at = ? WHERE id = ?')
          .bind(status === 'approved' ? 'published' : 'draft', now, item.content_id)
          .run();
      }

      return toCamelCase(item);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update review queue item '${id}': ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 9. Analytics & Reports
  // ─────────────────────────────────────────────────────────────────────────────

  public async getPerformanceAnalytics(teacherId: string): Promise<Record<string, unknown>> {
    try {
      const classes = await this.listClasses(teacherId);
      if (classes.length === 0) {
        return { averageQuizScore: 0, averageAssignmentScore: 0, passRatePercentage: 0 };
      }

      const subjectIds = classes.map((c) => c.subjectId);
      const subjectPlaceholders = subjectIds.map(() => '?').join(', ');

      const quizQuery = `
        SELECT AVG(qr.score) as avg_score, AVG(qr.accuracy_percentage) as avg_accuracy
        FROM quiz_results qr
        JOIN quizzes q ON qr.quiz_id = q.id
        WHERE q.subject_id IN (${subjectPlaceholders})
      `;
      const quizRes = await this.db
        .prepare(quizQuery)
        .bind(...subjectIds)
        .first<{ avg_score: number; avg_accuracy: number }>();

      const asgnQuery = `
        SELECT AVG(asub.score) as avg_score, 
               SUM(CASE WHEN asub.score >= a.pass_marks THEN 1 ELSE 0 END) * 100.0 / COUNT(asub.id) as pass_rate
        FROM assignment_submissions asub
        JOIN assignments a ON asub.assignment_id = a.id
        WHERE a.subject_id IN (${subjectPlaceholders}) AND asub.status = 'graded'
      `;
      const asgnRes = await this.db
        .prepare(asgnQuery)
        .bind(...subjectIds)
        .first<{ avg_score: number; pass_rate: number }>();

      return {
        averageQuizScore: quizRes?.avg_score || 0,
        averageQuizAccuracy: quizRes?.avg_accuracy || 0,
        averageAssignmentScore: asgnRes?.avg_score || 0,
        passRatePercentage: asgnRes?.pass_rate || 0,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to compute performance analytics: ${error.message}`);
    }
  }

  public async getEngagementAnalytics(teacherId: string): Promise<Record<string, unknown>> {
    try {
      const classes = await this.listClasses(teacherId);
      if (classes.length === 0) {
        return { totalStudents: 0, activeStudentsCount: 0, submissionsCount: 0 };
      }

      const students = await this.listStudents(teacherId);
      const studentIds = students.map((s) => s.id as string);

      let submissionsCount = 0;
      if (studentIds.length > 0) {
        const studentPlaceholders = studentIds.map(() => '?').join(', ');
        const subCount = await this.db
          .prepare(
            `SELECT COUNT(*) as count 
             FROM assignment_submissions 
             WHERE student_id IN (${studentPlaceholders}) AND status = 'submitted'`,
          )
          .bind(...studentIds)
          .first<{ count: number }>();
        submissionsCount = subCount?.count || 0;
      }

      return {
        totalStudents: students.length,
        submissionsCount,
        classesCount: classes.length,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to compute engagement analytics: ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 10. Dashboard & Communications
  // ─────────────────────────────────────────────────────────────────────────────

  public async getDashboardSummary(teacherId: string): Promise<Record<string, unknown>> {
    try {
      const classes = await this.listClasses(teacherId);
      const totalClasses = classes.length;

      const students = await this.listStudents(teacherId);
      const totalStudents = students.length;

      let pendingSubmissions = 0;
      const assignments = await this.listAssignments(teacherId);
      if (assignments.length > 0) {
        const asgnIds = assignments.map((a) => a.id as string);
        const placeholders = asgnIds.map(() => '?').join(', ');
        const row = await this.db
          .prepare(
            `SELECT COUNT(*) as count 
             FROM assignment_submissions 
             WHERE assignment_id IN (${placeholders}) AND status = 'submitted'`,
          )
          .bind(...asgnIds)
          .first<{ count: number }>();
        pendingSubmissions = row?.count || 0;
      }

      const notes = await this.listNotes(teacherId);
      const totalNotes = notes.length;

      return {
        totalClasses,
        totalStudents,
        pendingSubmissions,
        totalNotes,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch dashboard summary: ${error.message}`);
    }
  }

  public async listCommunications(teacherId: string): Promise<TeacherCommunicationEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM teacher_communications WHERE teacher_id = ? AND deleted_at IS NULL ORDER BY created_at DESC',
        )
        .bind(teacherId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        teacherId: row.teacher_id as string,
        classId: (row.class_id as string) || null,
        title: row.title as string,
        content: row.content as string,
        communicationType:
          row.communication_type as TeacherCommunicationEntity['communicationType'],
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
        deletedAt: (row.deleted_at as string) || null,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing communications: ${error.message}`);
    }
  }

  public async createCommunication(
    teacherId: string,
    data: CreateCommunicationInput,
  ): Promise<TeacherCommunicationEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO teacher_communications
           (id, teacher_id, class_id, title, content, communication_type, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          teacherId,
          data.classId || null,
          data.title,
          data.content,
          data.communicationType,
          now,
          now,
        )
        .run();

      const row = await this.db
        .prepare('SELECT * FROM teacher_communications WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) throw new Error('Communication creation verification failed.');

      return {
        id: row.id as string,
        teacherId: row.teacher_id as string,
        classId: (row.class_id as string) || null,
        title: row.title as string,
        content: row.content as string,
        communicationType:
          row.communication_type as TeacherCommunicationEntity['communicationType'],
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
        deletedAt: (row.deleted_at as string) || null,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating communication: ${error.message}`);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 12. Additional Completeness Features (Subjects, Files, Calendar, Notifications)
  // ─────────────────────────────────────────────────────────────────────────────

  public async listSubjects(): Promise<Record<string, unknown>[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT id, name, code, description FROM subjects ORDER BY name ASC')
        .all<Record<string, unknown>>();
      return results || [];
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to retrieve global subjects: ${error.message}`);
    }
  }

  public async listCalendarEvents(teacherId: string): Promise<TeacherCalendarEventEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM teacher_calendar_events WHERE teacher_id = ? ORDER BY start_at ASC')
        .bind(teacherId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        teacherId: row.teacher_id as string,
        classId: (row.class_id as string) || null,
        title: row.title as string,
        description: (row.description as string) || null,
        startAt: row.start_at as string,
        endAt: row.end_at as string,
        eventType: row.event_type as TeacherCalendarEventEntity['eventType'],
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing calendar events: ${error.message}`);
    }
  }

  public async getCalendarEvent(id: string): Promise<TeacherCalendarEventEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM teacher_calendar_events WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        id: row.id as string,
        teacherId: row.teacher_id as string,
        classId: (row.class_id as string) || null,
        title: row.title as string,
        description: (row.description as string) || null,
        startAt: row.start_at as string,
        endAt: row.end_at as string,
        eventType: row.event_type as TeacherCalendarEventEntity['eventType'],
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching calendar event '${id}': ${error.message}`);
    }
  }

  public async createCalendarEvent(
    teacherId: string,
    data: CreateTeacherCalendarEventInput,
  ): Promise<TeacherCalendarEventEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO teacher_calendar_events
           (id, teacher_id, class_id, title, description, start_at, end_at, event_type, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          teacherId,
          data.classId || null,
          data.title,
          data.description || null,
          data.startAt,
          data.endAt,
          data.eventType,
          now,
          now,
        )
        .run();

      const created = await this.getCalendarEvent(id);
      if (!created) throw new Error('Calendar event creation verification failed.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create calendar event: ${error.message}`);
    }
  }

  public async deleteCalendarEvent(id: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('DELETE FROM teacher_calendar_events WHERE id = ?')
        .bind(id)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting calendar event '${id}': ${error.message}`);
    }
  }

  public async listFiles(teacherId: string): Promise<TeacherFileEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM teacher_files WHERE teacher_id = ? ORDER BY created_at DESC')
        .bind(teacherId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        teacherId: row.teacher_id as string,
        fileName: row.file_name as string,
        filePath: row.file_path as string,
        fileSize: Number(row.file_size),
        mimeType: row.mime_type as string,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing teacher files: ${error.message}`);
    }
  }

  public async getFile(id: string): Promise<TeacherFileEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM teacher_files WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        id: row.id as string,
        teacherId: row.teacher_id as string,
        fileName: row.file_name as string,
        filePath: row.file_path as string,
        fileSize: Number(row.file_size),
        mimeType: row.mime_type as string,
        createdAt: row.created_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching teacher file '${id}': ${error.message}`);
    }
  }

  public async createFile(
    teacherId: string,
    data: CreateTeacherFileInput,
  ): Promise<TeacherFileEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO teacher_files
           (id, teacher_id, file_name, file_path, file_size, mime_type, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(id, teacherId, data.fileName, data.filePath, data.fileSize, data.mimeType, now)
        .run();

      const created = await this.getFile(id);
      if (!created) throw new Error('File creation verification failed.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving teacher file metadata: ${error.message}`);
    }
  }

  public async deleteFile(id: string): Promise<boolean> {
    try {
      const result = await this.db.prepare('DELETE FROM teacher_files WHERE id = ?').bind(id).run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting teacher file metadata '${id}': ${error.message}`);
    }
  }

  public async listNotifications(teacherId: string): Promise<TeacherNotificationEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM teacher_notifications WHERE teacher_id = ? ORDER BY created_at DESC',
        )
        .bind(teacherId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        teacherId: row.teacher_id as string,
        title: row.title as string,
        message: row.message as string,
        isRead: Number(row.is_read) === 1,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing teacher notifications: ${error.message}`);
    }
  }

  public async markNotificationRead(id: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('UPDATE teacher_notifications SET is_read = 1 WHERE id = ?')
        .bind(id)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed marking notification '${id}' as read: ${error.message}`);
    }
  }

  // Helper mapper
  private mapRowToNote(row: Record<string, unknown>): NoteEntity {
    return {
      id: row.id as string,
      title: row.title as string,
      slug: row.slug as string,
      subjectId: row.subject_id as string,
      topicId: (row.topic_id as string) || null,
      authorId: row.author_id as string,
      contentMarkdown: row.content_markdown as string,
      estimatedReadMinutes: Number(row.estimated_read_minutes || 5),
      status: row.status as NoteEntity['status'],
      productId: row.product_id as NoteEntity['productId'],
      version: Number(row.version || 1),
      publishedAt: (row.published_at as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
      deletedAt: (row.deleted_at as string) || null,
    };
  }
}
