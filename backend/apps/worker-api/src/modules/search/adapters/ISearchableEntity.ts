import type { SearchDocument } from '../models/SearchDocument';

/**
 * Universal SearchableEntity Adapter Interface.
 * Every domain module (Notes, Assignments, Teachers, Students, Current Affairs, Magazine, Quizzes)
 * implements this interface to convert internal domain models into a unified SearchDocument model.
 */
export interface ISearchableEntity<TDomainModel = Record<string, unknown>> {
  /**
   * Convert the domain model instance into a standardized SearchDocument.
   */
  toSearchDocument(entity?: TDomainModel): SearchDocument;

  /**
   * Extract unique entity identifier.
   */
  getEntityId(entity?: TDomainModel): string;

  /**
   * Extract entity type classification string.
   */
  getEntityType(): string;
}

/**
 * Abstract Base Adapter for Searchable Entities.
 */
export abstract class BaseSearchableEntityAdapter<TDomainModel>
  implements ISearchableEntity<TDomainModel>
{
  abstract toSearchDocument(entity: TDomainModel): SearchDocument;
  abstract getEntityId(entity: TDomainModel): string;
  abstract getEntityType(): string;
}
