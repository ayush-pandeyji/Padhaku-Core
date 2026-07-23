import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { AcademicProfileEntity } from '../types/student.types';

export class AcademicRepository extends BaseRepository<
  AcademicProfileEntity,
  { userId: string; enrollmentNumber?: string },
  Partial<AcademicProfileEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_academic_profiles');
  }

  public async getAcademicProfile(userId: string): Promise<AcademicProfileEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM student_academic_profiles WHERE user_id = ?')
        .bind(userId)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.user_id as string,
        userId: row.user_id as string,
        platformId: (row.platform_id as string) || null,
        universityId: (row.university_id as string) || null,
        collegeId: (row.college_id as string) || null,
        departmentId: (row.department_id as string) || null,
        branchId: (row.branch_id as string) || null,
        semesterId: (row.semester_id as string) || null,
        batchYear: row.batch_year === null ? null : Number(row.batch_year),
        enrollmentNumber: (row.enrollment_number as string) || null,
        graduationYear: row.graduation_year === null ? null : Number(row.graduation_year),
        academicStatus: (row.academic_status as 'active' | 'graduated' | 'paused') || 'active',
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching academic profile '${userId}': ${error.message}`);
    }
  }

  public async saveAcademicProfile(
    userId: string,
    data: Partial<AcademicProfileEntity>,
  ): Promise<AcademicProfileEntity> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO student_academic_profiles
           (user_id, platform_id, university_id, college_id, department_id, branch_id, semester_id, batch_year, enrollment_number, graduation_year, academic_status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET
             platform_id = COALESCE(excluded.platform_id, student_academic_profiles.platform_id),
             university_id = COALESCE(excluded.university_id, student_academic_profiles.university_id),
             college_id = COALESCE(excluded.college_id, student_academic_profiles.college_id),
             department_id = COALESCE(excluded.department_id, student_academic_profiles.department_id),
             branch_id = COALESCE(excluded.branch_id, student_academic_profiles.branch_id),
             semester_id = COALESCE(excluded.semester_id, student_academic_profiles.semester_id),
             batch_year = COALESCE(excluded.batch_year, student_academic_profiles.batch_year),
             enrollment_number = COALESCE(excluded.enrollment_number, student_academic_profiles.enrollment_number),
             graduation_year = COALESCE(excluded.graduation_year, student_academic_profiles.graduation_year),
             academic_status = COALESCE(excluded.academic_status, student_academic_profiles.academic_status),
             updated_at = excluded.updated_at`,
        )
        .bind(
          userId,
          data.platformId || null,
          data.universityId || null,
          data.collegeId || null,
          data.departmentId || null,
          data.branchId || null,
          data.semesterId || null,
          data.batchYear ?? null,
          data.enrollmentNumber || null,
          data.graduationYear ?? null,
          data.academicStatus || 'active',
          now,
          now,
        )
        .run();

      return (await this.getAcademicProfile(userId))!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving academic profile: ${error.message}`);
    }
  }
}
