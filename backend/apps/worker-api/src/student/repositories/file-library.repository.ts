import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { FileLibraryEntity } from '../types/student.types';

export class FileLibraryRepository extends BaseRepository<
  FileLibraryEntity,
  { assetId: string; fileName: string },
  Partial<FileLibraryEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_file_library');
  }

  public async addFile(
    studentId: string,
    data: {
      assetId: string;
      fileName: string;
      fileType?: string | null;
      fileSize?: number | null;
      tags?: string[];
      sourceType?: FileLibraryEntity['sourceType'];
    },
  ): Promise<FileLibraryEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const tagsJson = data.tags ? JSON.stringify(data.tags) : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO student_file_library
           (id, student_id, asset_id, file_name, file_type, file_size, tags, is_pinned, is_favorite, source_type, added_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)
           ON CONFLICT(student_id, asset_id) DO NOTHING`,
        )
        .bind(
          id,
          studentId,
          data.assetId,
          data.fileName,
          data.fileType ?? null,
          data.fileSize ?? null,
          tagsJson,
          data.sourceType ?? null,
          now,
        )
        .run();

      return {
        id,
        studentId,
        assetId: data.assetId,
        fileName: data.fileName,
        fileType: data.fileType ?? null,
        fileSize: data.fileSize ?? null,
        tags: data.tags ?? [],
        isPinned: false,
        isFavorite: false,
        sourceType: data.sourceType ?? null,
        addedAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed adding file to library: ${error.message}`);
    }
  }

  public async listFiles(
    studentId: string,
    filters: { favorite?: boolean; pinned?: boolean; fileType?: string } = {},
  ): Promise<FileLibraryEntity[]> {
    try {
      let query = 'SELECT * FROM student_file_library WHERE student_id = ?';
      const bindings: unknown[] = [studentId];

      if (filters.favorite !== undefined) {
        query += ' AND is_favorite = ?';
        bindings.push(filters.favorite ? 1 : 0);
      }
      if (filters.pinned !== undefined) {
        query += ' AND is_pinned = ?';
        bindings.push(filters.pinned ? 1 : 0);
      }
      if (filters.fileType) {
        query += ' AND file_type = ?';
        bindings.push(filters.fileType);
      }

      query += ' ORDER BY is_pinned DESC, added_at DESC';

      const { results } = await this.db
        .prepare(query)
        .bind(...bindings)
        .all<Record<string, unknown>>();
      return (results ?? []).map((r) => this.mapRow(r));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing file library: ${error.message}`);
    }
  }

  public async toggleFavorite(studentId: string, fileId: string): Promise<boolean> {
    try {
      await this.db
        .prepare(
          `UPDATE student_file_library
           SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END
           WHERE id = ? AND student_id = ?`,
        )
        .bind(fileId, studentId)
        .run();
      return true;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed toggling favorite: ${error.message}`);
    }
  }

  public async togglePin(studentId: string, fileId: string): Promise<boolean> {
    try {
      await this.db
        .prepare(
          `UPDATE student_file_library
           SET is_pinned = CASE WHEN is_pinned = 1 THEN 0 ELSE 1 END
           WHERE id = ? AND student_id = ?`,
        )
        .bind(fileId, studentId)
        .run();
      return true;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed toggling pin: ${error.message}`);
    }
  }

  public async removeFile(studentId: string, fileId: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('DELETE FROM student_file_library WHERE id = ? AND student_id = ?')
        .bind(fileId, studentId)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed removing file from library: ${error.message}`);
    }
  }

  private mapRow(row: Record<string, unknown>): FileLibraryEntity {
    return {
      id: row.id as string,
      studentId: row.student_id as string,
      assetId: row.asset_id as string,
      fileName: row.file_name as string,
      fileType: (row.file_type as string) ?? null,
      fileSize: row.file_size !== null ? Number(row.file_size) : null,
      tags: row.tags ? JSON.parse(row.tags as string) : [],
      isPinned: Number(row.is_pinned) === 1,
      isFavorite: Number(row.is_favorite) === 1,
      sourceType: (row.source_type as FileLibraryEntity['sourceType']) ?? null,
      addedAt: row.added_at as string,
    };
  }
}
