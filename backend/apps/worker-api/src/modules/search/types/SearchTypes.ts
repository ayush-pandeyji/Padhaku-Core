/**
 * Represents searchable entity types within the platform.
 */
export enum SearchEntityType {
  NOTE = 'note',
  QUIZ = 'quiz',
  ASSIGNMENT = 'assignment',
  QUESTION = 'question',
  TEACHER = 'teacher',
  STUDENT = 'student',
  MAGAZINE = 'magazine',
  CURRENT_AFFAIRS = 'current_affairs',
  COMMUNICATION = 'communication',
}

/**
 * Supported index providers.
 */
export type SearchProviderType =
  | 'd1'
  | 'vectorize'
  | 'meilisearch'
  | 'typesense'
  | 'elasticsearch'
  | 'opensearch';

/**
 * Supported search cache providers.
 */
export type SearchCacheProviderType = 'kv' | 'redis' | 'memory' | 'edge';
