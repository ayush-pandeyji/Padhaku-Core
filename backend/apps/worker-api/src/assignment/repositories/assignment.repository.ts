import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  AssignmentEntity,
  AssignmentStatus,
  AssignmentType,
  RubricEntity,
} from '../types/assignment.types';

export class AssignmentRepository extends BaseRepository<
  AssignmentEntity,
  {
    title: string;
    dueAt: string;
    assignmentType?: AssignmentType;
    description?: string | null;
    creatorId?: string | null;
    subjectId?: string | null;
    platformId?: string | null;
    maxMarks?: number;
    passMarks?: number;
    availableFrom?: string;
    allowLateSubmission?: boolean;
    latePenaltyPercentage?: number;
  },
  Partial<AssignmentEntity>
> {
  constructor(db: D1Database) {
    super(db, 'assignments');
  }

  /**
   * Registers a new assignment manifest and optional rubric criteria.
   */
  public async createAssignment(data: {
    title: string;
    dueAt: string;
    assignmentType?: AssignmentType;
    description?: string | null;
    creatorId?: string | null;
    subjectId?: string | null;
    platformId?: string | null;
    maxMarks?: number;
    passMarks?: number;
    availableFrom?: string;
    allowLateSubmission?: boolean;
    latePenaltyPercentage?: number;
    status?: AssignmentStatus;
    rubrics?: Array<{ criteriaName: string; maxPoints: number; description?: string }>;
  }): Promise<AssignmentEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO assignments
           (id, title, description, creator_id, subject_id, platform_id, assignment_type, max_marks, pass_marks, due_at, available_from, allow_late_submission, late_penalty_percentage, status, version, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .bind(
          id,
          data.title,
          data.description || null,
          data.creatorId || null,
          data.subjectId || null,
          data.platformId || null,
          data.assignmentType || 'mixed',
          data.maxMarks ?? 100,
          data.passMarks ?? 40,
          data.dueAt,
          data.availableFrom || now,
          data.allowLateSubmission === false ? 0 : 1,
          data.latePenaltyPercentage ?? 10,
          data.status || 'draft',
          now,
          now,
        )
        .run();

      // Insert Rubric Criteria if provided
      if (data.rubrics && data.rubrics.length > 0) {
        await this.createRubrics(id, data.rubrics);
      }

      const created = await this.findAssignmentById(id);
      if (!created) {
        throw new Error('Assignment creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating assignment manifest: ${error.message}`);
    }
  }

  /**
   * Finds an assignment by ID along with attached rubric criteria.
   */
  public async findAssignmentById(id: string): Promise<AssignmentEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM assignments WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const assignment = this.mapRowToAssignment(row);
      const rubrics = await this.findRubricsByAssignmentId(id);

      return { ...assignment, rubrics };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed finding assignment '${id}': ${error.message}`);
    }
  }

  /**
   * Queries assignments with filter options.
   */
  public async queryAssignments(filters: {
    subjectId?: string;
    status?: AssignmentStatus;
    assignmentType?: AssignmentType;
  }): Promise<AssignmentEntity[]> {
    try {
      let query = 'SELECT * FROM assignments WHERE 1=1';
      const bindings: unknown[] = [];

      if (filters.subjectId) {
        query += ' AND subject_id = ?';
        bindings.push(filters.subjectId);
      }
      if (filters.status) {
        query += ' AND status = ?';
        bindings.push(filters.status);
      }
      if (filters.assignmentType) {
        query += ' AND assignment_type = ?';
        bindings.push(filters.assignmentType);
      }

      query += ' ORDER BY created_at DESC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      const list: AssignmentEntity[] = [];
      for (const row of results || []) {
        const asgn = this.mapRowToAssignment(row);
        const rubrics = await this.findRubricsByAssignmentId(asgn.id);
        list.push({ ...asgn, rubrics });
      }

      return list;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed querying assignments: ${error.message}`);
    }
  }

  /**
   * Updates assignment details and increments version counter.
   */
  public async updateAssignment(
    id: string,
    data: Partial<AssignmentEntity>,
  ): Promise<AssignmentEntity | null> {
    const now = new Date().toISOString();
    try {
      const current = await this.findAssignmentById(id);
      if (!current) return null;

      const newVersion = current.version + 1;
      const updates: string[] = ['version = ?', 'updated_at = ?'];
      const bindings: unknown[] = [newVersion, now];

      if (data.title !== undefined) {
        updates.push('title = ?');
        bindings.push(data.title);
      }
      if (data.description !== undefined) {
        updates.push('description = ?');
        bindings.push(data.description);
      }
      if (data.dueAt !== undefined) {
        updates.push('due_at = ?');
        bindings.push(data.dueAt);
      }
      if (data.maxMarks !== undefined) {
        updates.push('max_marks = ?');
        bindings.push(data.maxMarks);
      }
      if (data.passMarks !== undefined) {
        updates.push('pass_marks = ?');
        bindings.push(data.passMarks);
      }
      if (data.status !== undefined) {
        updates.push('status = ?');
        bindings.push(data.status);
      }

      bindings.push(id);

      await this.db
        .prepare(`UPDATE assignments SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...bindings)
        .run();

      return await this.findAssignmentById(id);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed updating assignment '${id}': ${error.message}`);
    }
  }

  /**
   * Deletes an assignment.
   */
  public async deleteAssignment(id: string): Promise<boolean> {
    try {
      const result = await this.db.prepare('DELETE FROM assignments WHERE id = ?').bind(id).run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting assignment '${id}': ${error.message}`);
    }
  }

  public async createRubrics(
    assignmentId: string,
    rubrics: Array<{ criteriaName: string; maxPoints: number; description?: string }>,
  ): Promise<RubricEntity[]> {
    const list: RubricEntity[] = [];
    for (let i = 0; i < rubrics.length; i++) {
      const r = rubrics[i];
      const id = crypto.randomUUID();
      await this.db
        .prepare(
          'INSERT INTO assignment_rubrics (id, assignment_id, criteria_name, description, max_points, order_index) VALUES (?, ?, ?, ?, ?, ?)',
        )
        .bind(id, assignmentId, r.criteriaName, r.description || null, r.maxPoints, i)
        .run();

      list.push({
        id,
        assignmentId,
        criteriaName: r.criteriaName,
        description: r.description || null,
        maxPoints: r.maxPoints,
        orderIndex: i,
      });
    }
    return list;
  }

  public async findRubricsByAssignmentId(assignmentId: string): Promise<RubricEntity[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM assignment_rubrics WHERE assignment_id = ? ORDER BY order_index ASC')
      .bind(assignmentId)
      .all<Record<string, unknown>>();

    return (results || []).map((row) => ({
      id: row.id as string,
      assignmentId: row.assignment_id as string,
      criteriaName: row.criteria_name as string,
      description: (row.description as string) || null,
      maxPoints: Number(row.max_points || 0),
      orderIndex: Number(row.order_index || 0),
    }));
  }

  private mapRowToAssignment(row: Record<string, unknown>): AssignmentEntity {
    return {
      id: row.id as string,
      title: row.title as string,
      description: (row.description as string) || null,
      creatorId: (row.creator_id as string) || null,
      subjectId: (row.subject_id as string) || null,
      platformId: (row.platform_id as string) || null,
      assignmentType: row.assignment_type as AssignmentType,
      maxMarks: Number(row.max_marks || 100),
      passMarks: Number(row.pass_marks || 40),
      dueAt: row.due_at as string,
      availableFrom: row.available_from as string,
      allowLateSubmission: Number(row.allow_late_submission) === 1,
      latePenaltyPercentage: Number(row.late_penalty_percentage || 10),
      status: row.status as AssignmentStatus,
      version: Number(row.version || 1),
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
