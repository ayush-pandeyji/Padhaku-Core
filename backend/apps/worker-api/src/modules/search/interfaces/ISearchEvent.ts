/**
 * Enumeration of all Search Engine Event topics.
 */
export enum SearchEventType {
  CONTENT_PUBLISHED = 'ContentPublished',
  CONTENT_UPDATED = 'ContentUpdated',
  CONTENT_DELETED = 'ContentDeleted',
  TEACHER_UPDATED = 'TeacherUpdated',
  STUDENT_UPDATED = 'StudentUpdated',
  ASSIGNMENT_UPDATED = 'AssignmentUpdated',
  QUIZ_UPDATED = 'QuizUpdated',
  QUESTION_UPDATED = 'QuestionUpdated',
  MAGAZINE_UPDATED = 'MagazineUpdated',
  CURRENT_AFFAIRS_UPDATED = 'CurrentAffairsUpdated',
}

/**
 * Enterprise Search Event contract payload.
 * Every domain event emitted for search indexing must satisfy this structure.
 */
export interface ISearchEvent {
  eventId: string;
  eventName: SearchEventType | string;
  entityType: string;
  entityId: string;
  timestamp: string | number;
  action: 'create' | 'update' | 'delete' | 'publish';
  metadata?: Record<string, unknown>;
  payload?: Record<string, unknown>;
}
