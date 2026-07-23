import { DatabaseError } from '../../types/errors.types';
import type {
  BranchEntity,
  CollegeEntity,
  SemesterEntity,
  SubjectEntity,
  UniversityEntity,
} from '../types/academic.types';

export class AcademicRepository {
  constructor(private db: D1Database) {}

  /**
   * Retrieves all degree universities and boards.
   */
  public async findAllUniversities(): Promise<UniversityEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM universities WHERE is_active = 1 ORDER BY name ASC')
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        name: row.name as string,
        code: row.code as string,
        type: row.type as string,
        state: (row.state as string) || null,
        country: row.country as string,
        websiteUrl: (row.website_url as string) || null,
        isActive: Number(row.is_active) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch universities: ${error.message}`);
    }
  }

  /**
   * Retrieves affiliated colleges, optionally filtered by universityId.
   */
  public async findAllColleges(universityId?: string): Promise<CollegeEntity[]> {
    try {
      let query = 'SELECT * FROM colleges WHERE is_active = 1';
      const bindings: unknown[] = [];

      if (universityId) {
        query += ' AND university_id = ?';
        bindings.push(universityId);
      }

      query += ' ORDER BY name ASC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        universityId: (row.university_id as string) || null,
        name: row.name as string,
        code: row.code as string,
        state: (row.state as string) || null,
        city: (row.city as string) || null,
        isActive: Number(row.is_active) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch colleges: ${error.message}`);
    }
  }

  /**
   * Retrieves academic branches / specializations.
   */
  public async findAllBranches(departmentId?: string): Promise<BranchEntity[]> {
    try {
      let query = 'SELECT * FROM branches WHERE is_active = 1';
      const bindings: unknown[] = [];

      if (departmentId) {
        query += ' AND department_id = ?';
        bindings.push(departmentId);
      }

      query += ' ORDER BY name ASC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        departmentId: (row.department_id as string) || null,
        name: row.name as string,
        code: row.code as string,
        degreeLevel: row.degree_level as string,
        isActive: Number(row.is_active) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch branches: ${error.message}`);
    }
  }

  /**
   * Retrieves semesters, filtered by branchId if provided.
   */
  public async findAllSemesters(branchId?: string): Promise<SemesterEntity[]> {
    try {
      let query = 'SELECT * FROM semesters';
      const bindings: unknown[] = [];

      if (branchId) {
        query += ' WHERE branch_id = ?';
        bindings.push(branchId);
      }

      query += ' ORDER BY semester_number ASC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        branchId: row.branch_id as string,
        semesterNumber: Number(row.semester_number),
        name: row.name as string,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch semesters: ${error.message}`);
    }
  }

  /**
   * Retrieves subjects, filtered by semesterId if provided.
   */
  public async findAllSubjects(semesterId?: string): Promise<SubjectEntity[]> {
    try {
      let query = 'SELECT * FROM subjects WHERE is_active = 1';
      const bindings: unknown[] = [];

      if (semesterId) {
        query += ' AND semester_id = ?';
        bindings.push(semesterId);
      }

      query += ' ORDER BY name ASC';

      const stmt =
        bindings.length > 0 ? this.db.prepare(query).bind(...bindings) : this.db.prepare(query);
      const { results } = await stmt.all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        semesterId: row.semester_id as string,
        name: row.name as string,
        code: row.code as string,
        credits: Number(row.credits || 4),
        isActive: Number(row.is_active) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch subjects: ${error.message}`);
    }
  }
}
