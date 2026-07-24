// src/modules/search/indexing/IndexEvent.ts
/**
 * Enumeration of possible content change events that trigger indexing actions.
 */
export enum IndexEventType {
  CONTENT_CREATED = 'CONTENT_CREATED',
  CONTENT_UPDATED = 'CONTENT_UPDATED',
  CONTENT_DELETED = 'CONTENT_DELETED',
  CONTENT_PUBLISHED = 'CONTENT_PUBLISHED',
  CONTENT_ARCHIVED = 'CONTENT_ARCHIVED',
  SUBJECT_UPDATED = 'SUBJECT_UPDATED',
  TEACHER_UPDATED = 'TEACHER_UPDATED',
  BRANCH_UPDATED = 'BRANCH_UPDATED',
  SEMESTER_UPDATED = 'SEMESTER_UPDATED',
  BULK_IMPORT = 'BULK_IMPORT',
  BULK_DELETE = 'BULK_DELETE',
  REINDEX_REQUEST = 'REINDEX_REQUEST',
  FULL_REBUILD = 'FULL_REBUILD',
}

/**
 * Payload describing a single indexing event.
 */
export interface IndexEvent {
  id: string; // UUID
  type: IndexEventType;
  entityId?: string;
  entityType?: string;
  payload?: Record<string, unknown>;
  timestamp: number; // epoch ms
}
