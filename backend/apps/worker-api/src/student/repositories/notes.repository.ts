import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { StudentNoteEntity } from '../types/student.types';

export class NotesRepository extends BaseRepository<
  StudentNoteEntity,
  { title: string; content: string },
  Partial<StudentNoteEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_notes');
  }

  public async createNote(data: {
    studentId: string;
    title: string;
    content: string;
    contentRefId?: string | null;
    contentRefType?: StudentNoteEntity['contentRefType'];
    tags?: string[];
    color?: string | null;
  }): Promise<StudentNoteEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const tagsJson = data.tags ? JSON.stringify(data.tags) : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO student_notes
           (id, student_id, title, content, content_ref_id, content_ref_type, tags, is_pinned, is_archived, color, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?)`,
        )
        .bind(
          id,
          data.studentId,
          data.title,
          data.content,
          data.contentRefId ?? null,
          data.contentRefType ?? null,
          tagsJson,
          data.color ?? null,
          now,
          now,
        )
        .run();

      return {
        id,
        studentId: data.studentId,
        title: data.title,
        content: data.content,
        contentRefId: data.contentRefId ?? null,
        contentRefType: data.contentRefType ?? null,
        tags: data.tags ?? [],
        isPinned: false,
        isArchived: false,
        color: data.color ?? null,
        createdAt: now,
        updatedAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating student note: ${error.message}`);
    }
  }

  public async getNote(id: string, studentId: string): Promise<StudentNoteEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM student_notes WHERE id = ? AND student_id = ?')
        .bind(id, studentId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRow(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching note: ${error.message}`);
    }
  }

  public async listNotes(
    studentId: string,
    filters: { archived?: boolean; pinned?: boolean; tag?: string } = {},
  ): Promise<StudentNoteEntity[]> {
    try {
      let query = 'SELECT * FROM student_notes WHERE student_id = ?';
      const bindings: unknown[] = [studentId];

      if (filters.archived !== undefined) {
        query += ' AND is_archived = ?';
        bindings.push(filters.archived ? 1 : 0);
      }
      if (filters.pinned !== undefined) {
        query += ' AND is_pinned = ?';
        bindings.push(filters.pinned ? 1 : 0);
      }

      query += ' ORDER BY is_pinned DESC, updated_at DESC';

      const { results } = await this.db
        .prepare(query)
        .bind(...bindings)
        .all<Record<string, unknown>>();

      const notes = (results ?? []).map((r) => this.mapRow(r));

      if (filters.tag) {
        return notes.filter((n) => n.tags?.includes(filters.tag!));
      }

      return notes;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing notes: ${error.message}`);
    }
  }

  public async updateNote(
    id: string,
    studentId: string,
    data: {
      title?: string;
      content?: string;
      tags?: string[];
      isPinned?: boolean;
      isArchived?: boolean;
      color?: string | null;
    },
  ): Promise<StudentNoteEntity | null> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `UPDATE student_notes
           SET title = COALESCE(?, title),
               content = COALESCE(?, content),
               tags = COALESCE(?, tags),
               is_pinned = COALESCE(?, is_pinned),
               is_archived = COALESCE(?, is_archived),
               color = COALESCE(?, color),
               updated_at = ?
           WHERE id = ? AND student_id = ?`,
        )
        .bind(
          data.title ?? null,
          data.content ?? null,
          data.tags ? JSON.stringify(data.tags) : null,
          data.isPinned !== undefined ? (data.isPinned ? 1 : 0) : null,
          data.isArchived !== undefined ? (data.isArchived ? 1 : 0) : null,
          data.color ?? null,
          now,
          id,
          studentId,
        )
        .run();

      return this.getNote(id, studentId);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed updating note: ${error.message}`);
    }
  }

  public async deleteNote(id: string, studentId: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('DELETE FROM student_notes WHERE id = ? AND student_id = ?')
        .bind(id, studentId)
        .run();
      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed deleting note: ${error.message}`);
    }
  }

  private mapRow(row: Record<string, unknown>): StudentNoteEntity {
    return {
      id: row.id as string,
      studentId: row.student_id as string,
      title: row.title as string,
      content: row.content as string,
      contentRefId: (row.content_ref_id as string) ?? null,
      contentRefType: (row.content_ref_type as StudentNoteEntity['contentRefType']) ?? null,
      tags: row.tags ? JSON.parse(row.tags as string) : [],
      isPinned: Number(row.is_pinned) === 1,
      isArchived: Number(row.is_archived) === 1,
      color: (row.color as string) ?? null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
