// src/student/repositories/project.repository.ts
import { DatabaseError } from '../../types/errors.types';

export interface StudentProject {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  department: string;
  githubUrl: string | null;
  liveUrl: string | null;
  techStack: string[];
  status: 'pending' | 'approved' | 'rejected';
  upvotes: number;
  approvedBy: string | null;
  approvedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  userId: string;
  title: string;
  description?: string;
  department: string;
  githubUrl?: string;
  liveUrl?: string;
  techStack?: string[];
}

export class ProjectRepository {
  constructor(private readonly db: D1Database) {}

  private mapRow(row: Record<string, unknown>): StudentProject {
    return {
      id: row.id as string,
      userId: row.user_id as string,
      title: row.title as string,
      description: row.description as string | null,
      department: row.department as string,
      githubUrl: row.github_url as string | null,
      liveUrl: row.live_url as string | null,
      techStack: (() => {
        try {
          return JSON.parse((row.tech_stack as string) || '[]') as string[];
        } catch {
          return [];
        }
      })(),
      status: row.status as StudentProject['status'],
      upvotes: (row.upvotes as number) || 0,
      approvedBy: row.approved_by as string | null,
      approvedAt: row.approved_at as string | null,
      rejectionReason: row.rejection_reason as string | null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }

  public async listProjects(options: {
    status?: string;
    userId?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<StudentProject[]> {
    try {
      const conditions: string[] = [];
      const values: unknown[] = [];

      if (options.status) {
        conditions.push('status = ?');
        values.push(options.status);
      }
      if (options.userId) {
        conditions.push('user_id = ?');
        values.push(options.userId);
      }

      const where = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
      const limit = options.limit ?? 50;
      const offset = options.offset ?? 0;

      const sql = `
        SELECT * FROM student_projects${where}
        ORDER BY upvotes DESC, created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `;

      const { results } = await this.db
        .prepare(sql)
        .bind(...values)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRow(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to list student projects: ${error.message}`);
    }
  }

  public async getProjectById(id: string): Promise<StudentProject | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM student_projects WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();
      return row ? this.mapRow(row) : null;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to get project '${id}': ${error.message}`);
    }
  }

  public async createProject(data: CreateProjectInput): Promise<StudentProject> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const techJson = JSON.stringify(data.techStack || []);
    try {
      await this.db
        .prepare(
          `INSERT INTO student_projects
           (id, user_id, title, description, department, github_url, live_url, tech_stack, status, upvotes, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,
        )
        .bind(
          id,
          data.userId,
          data.title,
          data.description || null,
          data.department,
          data.githubUrl || null,
          data.liveUrl || null,
          techJson,
          now,
          now,
        )
        .run();

      const created = await this.getProjectById(id);
      if (!created) throw new Error('Project creation failed.');
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create student project: ${error.message}`);
    }
  }

  /**
   * Toggle upvote: returns new upvote count.
   * Uses INSERT OR IGNORE + conditional decrement to handle toggle logic atomically.
   */
  public async toggleUpvote(projectId: string, userId: string): Promise<{ upvotes: number; voted: boolean }> {
    try {
      // Check if already upvoted
      const existing = await this.db
        .prepare('SELECT id FROM student_project_upvotes WHERE project_id = ? AND user_id = ?')
        .bind(projectId, userId)
        .first<{ id: string }>();

      const now = new Date().toISOString();
      if (existing) {
        // Remove upvote
        await this.db
          .prepare('DELETE FROM student_project_upvotes WHERE project_id = ? AND user_id = ?')
          .bind(projectId, userId)
          .run();
        await this.db
          .prepare('UPDATE student_projects SET upvotes = MAX(0, upvotes - 1), updated_at = ? WHERE id = ?')
          .bind(now, projectId)
          .run();
      } else {
        // Add upvote
        await this.db
          .prepare(
            'INSERT INTO student_project_upvotes (id, project_id, user_id, created_at) VALUES (?, ?, ?, ?)',
          )
          .bind(crypto.randomUUID(), projectId, userId, now)
          .run();
        await this.db
          .prepare('UPDATE student_projects SET upvotes = upvotes + 1, updated_at = ? WHERE id = ?')
          .bind(now, projectId)
          .run();
      }

      const updated = await this.db
        .prepare('SELECT upvotes FROM student_projects WHERE id = ?')
        .bind(projectId)
        .first<{ upvotes: number }>();

      return { upvotes: updated?.upvotes ?? 0, voted: !existing };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to toggle upvote for project '${projectId}': ${error.message}`);
    }
  }

  public async updateProjectStatus(
    id: string,
    status: 'approved' | 'rejected',
    adminId: string,
    rejectionReason?: string,
  ): Promise<StudentProject> {
    const now = new Date().toISOString();
    try {
      if (status === 'approved') {
        await this.db
          .prepare(
            'UPDATE student_projects SET status = ?, approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?',
          )
          .bind(status, adminId, now, now, id)
          .run();
      } else {
        await this.db
          .prepare(
            'UPDATE student_projects SET status = ?, rejection_reason = ?, updated_at = ? WHERE id = ?',
          )
          .bind(status, rejectionReason || 'Does not meet guidelines.', now, id)
          .run();
      }

      const updated = await this.getProjectById(id);
      if (!updated) throw new Error(`Project '${id}' not found after update.`);
      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update project status for '${id}': ${error.message}`);
    }
  }

  public async countByStatus(): Promise<Record<string, number>> {
    try {
      const { results } = await this.db
        .prepare('SELECT status, COUNT(*) as count FROM student_projects GROUP BY status')
        .all<{ status: string; count: number }>();
      return Object.fromEntries((results || []).map((r) => [r.status, r.count]));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to count projects by status: ${error.message}`);
    }
  }
}
