import type { SearchDocument } from '../models/SearchDocument';
import { SearchEntityType } from '../types/SearchTypes';
import { BaseSearchableEntityAdapter } from './ISearchableEntity';

/** Note Entity Adapter Placeholder */
export class NoteSearchAdapter extends BaseSearchableEntityAdapter<Record<string, unknown>> {
  public getEntityType(): string {
    return SearchEntityType.NOTE;
  }
  public getEntityId(entity: Record<string, unknown>): string {
    return String(entity.id || '');
  }
  public toSearchDocument(entity: Record<string, unknown>): SearchDocument {
    return {
      id: `note_${entity.id}`,
      entityType: SearchEntityType.NOTE,
      entityId: String(entity.id || ''),
      platformId: String(entity.platformId || 'platform_default'),
      title: String(entity.title || ''),
      summary: String(entity.summary || ''),
      content: String(entity.content || ''),
      searchableContent: `${entity.title} ${entity.summary} ${entity.content}`,
      subject: String(entity.subject || ''),
      createdAt: String(entity.createdAt || new Date().toISOString()),
      updatedAt: String(entity.updatedAt || new Date().toISOString()),
    };
  }
}

/** Assignment Entity Adapter Placeholder */
export class AssignmentSearchAdapter extends BaseSearchableEntityAdapter<Record<string, unknown>> {
  public getEntityType(): string {
    return SearchEntityType.ASSIGNMENT;
  }
  public getEntityId(entity: Record<string, unknown>): string {
    return String(entity.id || '');
  }
  public toSearchDocument(entity: Record<string, unknown>): SearchDocument {
    return {
      id: `assignment_${entity.id}`,
      entityType: SearchEntityType.ASSIGNMENT,
      entityId: String(entity.id || ''),
      platformId: String(entity.platformId || 'platform_default'),
      title: String(entity.title || ''),
      summary: String(entity.description || ''),
      content: String(entity.instructions || ''),
      searchableContent: `${entity.title} ${entity.description}`,
      createdAt: String(entity.createdAt || new Date().toISOString()),
      updatedAt: String(entity.updatedAt || new Date().toISOString()),
    };
  }
}

/** Teacher Profile Entity Adapter Placeholder */
export class TeacherSearchAdapter extends BaseSearchableEntityAdapter<Record<string, unknown>> {
  public getEntityType(): string {
    return SearchEntityType.TEACHER;
  }
  public getEntityId(entity: Record<string, unknown>): string {
    return String(entity.id || '');
  }
  public toSearchDocument(entity: Record<string, unknown>): SearchDocument {
    return {
      id: `teacher_${entity.id}`,
      entityType: SearchEntityType.TEACHER,
      entityId: String(entity.id || ''),
      platformId: String(entity.platformId || 'platform_default'),
      title: String(entity.name || ''),
      summary: String(entity.department || ''),
      content: String(entity.bio || ''),
      searchableContent: `${entity.name} ${entity.department}`,
      createdAt: String(entity.createdAt || new Date().toISOString()),
      updatedAt: String(entity.updatedAt || new Date().toISOString()),
    };
  }
}

/** Student Profile Entity Adapter Placeholder */
export class StudentSearchAdapter extends BaseSearchableEntityAdapter<Record<string, unknown>> {
  public getEntityType(): string {
    return SearchEntityType.STUDENT;
  }
  public getEntityId(entity: Record<string, unknown>): string {
    return String(entity.id || '');
  }
  public toSearchDocument(entity: Record<string, unknown>): SearchDocument {
    return {
      id: `student_${entity.id}`,
      entityType: SearchEntityType.STUDENT,
      entityId: String(entity.id || ''),
      platformId: String(entity.platformId || 'platform_default'),
      title: String(entity.name || ''),
      summary: String(entity.branch || ''),
      content: String(entity.rollNumber || ''),
      searchableContent: `${entity.name} ${entity.rollNumber}`,
      createdAt: String(entity.createdAt || new Date().toISOString()),
      updatedAt: String(entity.updatedAt || new Date().toISOString()),
    };
  }
}

/** Current Affairs Entity Adapter Placeholder */
export class CurrentAffairsSearchAdapter extends BaseSearchableEntityAdapter<
  Record<string, unknown>
> {
  public getEntityType(): string {
    return SearchEntityType.CURRENT_AFFAIRS;
  }
  public getEntityId(entity: Record<string, unknown>): string {
    return String(entity.id || '');
  }
  public toSearchDocument(entity: Record<string, unknown>): SearchDocument {
    return {
      id: `ca_${entity.id}`,
      entityType: SearchEntityType.CURRENT_AFFAIRS,
      entityId: String(entity.id || ''),
      platformId: String(entity.platformId || 'platform_default'),
      title: String(entity.headline || ''),
      summary: String(entity.excerpt || ''),
      content: String(entity.articleBody || ''),
      searchableContent: `${entity.headline} ${entity.excerpt}`,
      createdAt: String(entity.createdAt || new Date().toISOString()),
      updatedAt: String(entity.updatedAt || new Date().toISOString()),
    };
  }
}

/** Magazine Entity Adapter Placeholder */
export class MagazineSearchAdapter extends BaseSearchableEntityAdapter<Record<string, unknown>> {
  public getEntityType(): string {
    return SearchEntityType.MAGAZINE;
  }
  public getEntityId(entity: Record<string, unknown>): string {
    return String(entity.id || '');
  }
  public toSearchDocument(entity: Record<string, unknown>): SearchDocument {
    return {
      id: `magazine_${entity.id}`,
      entityType: SearchEntityType.MAGAZINE,
      entityId: String(entity.id || ''),
      platformId: String(entity.platformId || 'platform_default'),
      title: String(entity.issueTitle || ''),
      summary: String(entity.edition || ''),
      content: String(entity.topicsCovered || ''),
      searchableContent: `${entity.issueTitle} ${entity.edition}`,
      createdAt: String(entity.createdAt || new Date().toISOString()),
      updatedAt: String(entity.updatedAt || new Date().toISOString()),
    };
  }
}
