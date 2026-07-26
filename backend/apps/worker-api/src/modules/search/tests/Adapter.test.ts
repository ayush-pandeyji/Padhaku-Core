import { describe, expect, it } from 'vitest';
import {
  NoteSearchAdapter,
  AssignmentSearchAdapter,
  TeacherSearchAdapter,
  StudentSearchAdapter,
  CurrentAffairsSearchAdapter,
  MagazineSearchAdapter,
} from '../adapters/EntityAdapters';
import { SearchEntityType } from '../types/SearchTypes';

describe('Searchable Entity Adapters', () => {
  it('NoteSearchAdapter transforms note domain model into SearchDocument', () => {
    const adapter = new NoteSearchAdapter();
    expect(adapter.getEntityType()).toBe(SearchEntityType.NOTE);

    const doc = adapter.toSearchDocument({
      id: 'note_1',
      title: 'Physics Chapter 1',
      summary: 'Summary of Mechanics',
      content: 'Detailed laws of motion',
      subject: 'Physics',
    });

    expect(doc.id).toBe('note_note_1');
    expect(doc.entityType).toBe(SearchEntityType.NOTE);
    expect(doc.title).toBe('Physics Chapter 1');
    expect(doc.subject).toBe('Physics');
  });

  it('AssignmentSearchAdapter transforms assignment domain model into SearchDocument', () => {
    const adapter = new AssignmentSearchAdapter();
    expect(adapter.getEntityType()).toBe(SearchEntityType.ASSIGNMENT);

    const doc = adapter.toSearchDocument({
      id: 'assign_1',
      title: 'Math Homework 3',
      description: 'Calculus exercises',
    });

    expect(doc.id).toBe('assignment_assign_1');
    expect(doc.title).toBe('Math Homework 3');
  });

  it('TeacherSearchAdapter transforms teacher profile into SearchDocument', () => {
    const adapter = new TeacherSearchAdapter();
    const doc = adapter.toSearchDocument({
      id: 'tch_1',
      name: 'Dr. Smith',
      department: 'Computer Science',
    });
    expect(doc.title).toBe('Dr. Smith');
  });

  it('StudentSearchAdapter transforms student profile into SearchDocument', () => {
    const adapter = new StudentSearchAdapter();
    const doc = adapter.toSearchDocument({ id: 'std_1', name: 'John Doe', rollNumber: 'CS101' });
    expect(doc.title).toBe('John Doe');
  });

  it('CurrentAffairsSearchAdapter transforms news article into SearchDocument', () => {
    const adapter = new CurrentAffairsSearchAdapter();
    const doc = adapter.toSearchDocument({ id: 'ca_1', headline: 'National Science Meet' });
    expect(doc.title).toBe('National Science Meet');
  });

  it('MagazineSearchAdapter transforms magazine issue into SearchDocument', () => {
    const adapter = new MagazineSearchAdapter();
    const doc = adapter.toSearchDocument({ id: 'mag_1', issueTitle: 'Tech Edition June 2026' });
    expect(doc.title).toBe('Tech Edition June 2026');
  });
});
