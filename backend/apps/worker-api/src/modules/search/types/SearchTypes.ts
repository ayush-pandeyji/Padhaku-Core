/**
 * Represents searchable entity types within the platform.
 * 
 * TODO: Extend in Sprint 2 as more modules are registered.
 */
export enum SearchEntityType {
  NOTE = 'note',
  QUIZ = 'quiz',
  ASSIGNMENT = 'assignment',
  QUESTION = 'question',
  COMMUNICATION = 'communication',
}

/**
 * Supported index providers.
 * 
 * TODO: Wire up provider factory logic in Sprint 2.
 */
export type SearchProviderType = 'd1' | 'vectorize' | 'meilisearch' | 'typesense' | 'elasticsearch';
