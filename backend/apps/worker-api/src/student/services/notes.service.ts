import type { NotesRepository } from '../repositories/notes.repository';
import type { StudentNoteEntity } from '../types/student.types';

export class NotesService {
  constructor(private notesRepository: NotesRepository) {}

  public async createNote(
    studentId: string,
    data: {
      title: string;
      content: string;
      contentRefId?: string | null;
      contentRefType?: StudentNoteEntity['contentRefType'];
      tags?: string[];
      color?: string | null;
    },
  ): Promise<StudentNoteEntity> {
    return this.notesRepository.createNote({ studentId, ...data });
  }

  public async getNote(studentId: string, noteId: string): Promise<StudentNoteEntity | null> {
    return this.notesRepository.getNote(noteId, studentId);
  }

  public async listNotes(
    studentId: string,
    filters: { archived?: boolean; pinned?: boolean; tag?: string } = {},
  ): Promise<StudentNoteEntity[]> {
    return this.notesRepository.listNotes(studentId, filters);
  }

  public async updateNote(
    studentId: string,
    noteId: string,
    data: {
      title?: string;
      content?: string;
      tags?: string[];
      isPinned?: boolean;
      isArchived?: boolean;
      color?: string | null;
    },
  ): Promise<StudentNoteEntity | null> {
    return this.notesRepository.updateNote(noteId, studentId, data);
  }

  public async deleteNote(studentId: string, noteId: string): Promise<{ deleted: boolean }> {
    const deleted = await this.notesRepository.deleteNote(noteId, studentId);
    return { deleted };
  }
}
