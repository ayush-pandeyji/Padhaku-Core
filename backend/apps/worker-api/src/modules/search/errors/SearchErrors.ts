import { BaseError } from '../../../types/errors.types';

/**
 * Base Exception for all Search Module errors.
 */
export class SearchError extends BaseError {
  constructor(message: string, code = 'SEARCH_ERROR', statusCode = 500) {
    super(message, code, statusCode);
  }
}

/**
 * Thrown when the D1 database binding is unavailable or disconnected.
 */
export class SearchDatabaseUnavailableError extends SearchError {
  constructor(message = 'Search database is unavailable', code = 'SEARCH_DB_UNAVAILABLE') {
    super(message, code, 503);
  }
}

/**
 * Thrown when the active search provider (D1, Vectorize, Typesense, etc.) is unreachable.
 */
export class SearchProviderUnavailableError extends SearchError {
  constructor(message = 'Search provider is unavailable', code = 'SEARCH_PROVIDER_UNAVAILABLE') {
    super(message, code, 503);
  }
}

/**
 * Thrown when a targeted search document or record does not exist.
 */
export class SearchRecordNotFoundError extends SearchError {
  constructor(message = 'Search document record not found', code = 'SEARCH_RECORD_NOT_FOUND') {
    super(message, code, 404);
  }
}

/**
 * Thrown when attempting to insert a document with a duplicate identifier.
 */
export class SearchDuplicateDocumentError extends SearchError {
  constructor(message = 'Search document already exists', code = 'SEARCH_DUPLICATE_DOCUMENT') {
    super(message, code, 409);
  }
}

/**
 * Thrown when the search index table or catalog is corrupted or uninitialized.
 */
export class SearchIndexUnavailableError extends SearchError {
  constructor(message = 'Search index catalog is unavailable', code = 'SEARCH_INDEX_UNAVAILABLE') {
    super(message, code, 500);
  }
}

/**
 * Thrown when database migration version mismatches required search schema.
 */
export class SearchMigrationMismatchError extends SearchError {
  constructor(
    message = 'Search database migration version mismatch',
    code = 'SEARCH_MIGRATION_MISMATCH',
  ) {
    super(message, code, 500);
  }
}

/**
 * Thrown when a search operation exceeds configured execution time limits.
 */
export class SearchTimeoutError extends SearchError {
  constructor(message = 'Search operation timed out', code = 'SEARCH_TIMEOUT') {
    super(message, code, 504);
  }
}

/**
 * Thrown when provider or search engine configuration is invalid.
 */
export class SearchConfigurationError extends SearchError {
  constructor(message = 'Invalid search engine configuration', code = 'SEARCH_CONFIG_ERROR') {
    super(message, code, 500);
  }
}

/**
 * Thrown when calling a method on a provider placeholder that is not yet implemented.
 */
export class SearchProviderNotImplementedError extends SearchError {
  constructor(providerName: string, methodName: string) {
    super(
      `Search provider '${providerName}' does not implement method '${methodName}'.`,
      'SEARCH_PROVIDER_NOT_IMPLEMENTED',
      501,
    );
  }
}

/**
 * Thrown when the search query syntax or format is invalid.
 */
export class SearchInvalidQueryError extends SearchError {
  constructor(message = 'Invalid search query provided', code = 'SEARCH_INVALID_QUERY') {
    super(message, code, 422);
  }
}

/**
 * Thrown when an unsupported search provider is requested.
 */
export class SearchUnsupportedProviderError extends SearchError {
  constructor(
    message = 'Unsupported search provider requested',
    code = 'SEARCH_UNSUPPORTED_PROVIDER',
  ) {
    super(message, code, 400);
  }
}

/**
 * Thrown when the search repository is unreachable or unavailable.
 */
export class SearchRepositoryUnavailableError extends SearchError {
  constructor(
    message = 'Search repository is unavailable',
    code = 'SEARCH_REPOSITORY_UNAVAILABLE',
  ) {
    super(message, code, 503);
  }
}

/**
 * Thrown when the search ranking engine fails or is unavailable.
 */
export class SearchRankingUnavailableError extends SearchError {
  constructor(
    message = 'Search ranking engine is unavailable',
    code = 'SEARCH_RANKING_UNAVAILABLE',
  ) {
    super(message, code, 500);
  }
}

/**
 * Thrown when the user is denied permission for a search operation.
 */
export class SearchPermissionDeniedError extends SearchError {
  constructor(message = 'Search permission denied', code = 'SEARCH_PERMISSION_DENIED') {
    super(message, code, 403);
  }
}

/**
 * Thrown when the caching system is offline or unavailable.
 */
export class SearchCacheUnavailableError extends SearchError {
  constructor(message = 'Search cache is unavailable', code = 'SEARCH_CACHE_UNAVAILABLE') {
    super(message, code, 500);
  }
}

/**
 * Thrown when searching for an unknown or unsupported entity.
 */
export class SearchUnknownEntityError extends SearchError {
  constructor(message = 'Unknown search entity type requested', code = 'SEARCH_UNKNOWN_ENTITY') {
    super(message, code, 400);
  }
}
