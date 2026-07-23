import { describe, expect, it } from 'vitest';
import type { NotesRepository } from '../../../src/student/repositories/notes.repository';
import { NotesService } from '../../../src/student/services/notes.service';
import type { StudentNoteEntity } from '../../../src/student/types/student.types';

const baseNote: StudentNoteEntity = {
  id: 'note-1',
  studentId: 'usr-1',
  title: 'Data Structures Overview',
  content: 'Arrays, Linked Lists, Trees...',
  contentRefId: null,
  contentRefType: null,
  tags: ['ds', 'algorithms'],
  isPinned: false,
  isArchived: false,
  color: null,
  createdAt: '2026-07-24T00:00:00Z',
  updatedAt: '2026-07-24T00:00:00Z',
};

const mockRepo = {
  createNote: async (data: Parameters<typeof mockRepo.createNote>[0]) =>
    ({ ...baseNote, ...data }) as StudentNoteEntity,
  getNote: async (id: string, _sid: string) => (id === 'note-1' ? baseNote : null),
  listNotes: async (_sid: string) => [baseNote],
  updateNote: async (_id: string, _sid: string, data: Partial<StudentNoteEntity>) =>
    ({ ...baseNote, ...data }) as StudentNoteEntity,
  deleteNote: async () => true,
} as unknown as NotesRepository;

const service = new NotesService(mockRepo);

describe('NotesService', () => {
  it('should create a note', async () => {
    const note = await service.createNote('usr-1', {
      title: 'Data Structures Overview',
      content: 'Arrays, Linked Lists, Trees...',
      tags: ['ds'],
    });
    expect(note.title).toBe('Data Structures Overview');
    expect(note.tags).toContain('ds');
  });

  it('should list notes for student', async () => {
    const notes = await service.listNotes('usr-1');
    expect(notes.length).toBeGreaterThan(0);
    expect(notes[0].studentId).toBe('usr-1');
  });

  it('should pin a note via updateNote', async () => {
    const updated = await service.updateNote('usr-1', 'note-1', { isPinned: true });
    expect(updated?.isPinned).toBe(true);
  });

  it('should delete a note', async () => {
    const result = await service.deleteNote('usr-1', 'note-1');
    expect(result.deleted).toBe(true);
  });
});
