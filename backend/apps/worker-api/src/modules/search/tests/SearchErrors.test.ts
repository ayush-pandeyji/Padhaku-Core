import { describe, expect, it } from 'vitest';
import {
  SearchError,
  SearchDatabaseUnavailableError,
  SearchProviderUnavailableError,
  SearchRecordNotFoundError,
  SearchDuplicateDocumentError,
  SearchIndexUnavailableError,
  SearchMigrationMismatchError,
  SearchTimeoutError,
  SearchConfigurationError,
  SearchProviderNotImplementedError,
} from '../errors/SearchErrors';

describe('Search Repository Error Exceptions', () => {
  it('SearchDatabaseUnavailableError inherits from BaseError with 503 status', () => {
    const err = new SearchDatabaseUnavailableError();
    expect(err).toBeInstanceOf(SearchError);
    expect(err.statusCode).toBe(503);
    expect(err.code).toBe('SEARCH_DB_UNAVAILABLE');
  });

  it('SearchProviderUnavailableError inherits from BaseError with 503 status', () => {
    const err = new SearchProviderUnavailableError();
    expect(err.statusCode).toBe(503);
  });

  it('SearchRecordNotFoundError inherits from BaseError with 404 status', () => {
    const err = new SearchRecordNotFoundError();
    expect(err.statusCode).toBe(404);
  });

  it('SearchDuplicateDocumentError inherits from BaseError with 409 status', () => {
    const err = new SearchDuplicateDocumentError();
    expect(err.statusCode).toBe(409);
  });

  it('SearchIndexUnavailableError inherits from BaseError with 500 status', () => {
    const err = new SearchIndexUnavailableError();
    expect(err.statusCode).toBe(500);
  });

  it('SearchMigrationMismatchError inherits from BaseError with 500 status', () => {
    const err = new SearchMigrationMismatchError();
    expect(err.statusCode).toBe(500);
  });

  it('SearchTimeoutError inherits from BaseError with 504 status', () => {
    const err = new SearchTimeoutError();
    expect(err.statusCode).toBe(504);
  });

  it('SearchConfigurationError inherits from BaseError with 500 status', () => {
    const err = new SearchConfigurationError();
    expect(err.statusCode).toBe(500);
  });

  it('SearchProviderNotImplementedError inherits from BaseError with 501 status', () => {
    const err = new SearchProviderNotImplementedError('vectorize', 'search');
    expect(err.statusCode).toBe(501);
    expect(err.message).toContain("Search provider 'vectorize' does not implement method 'search'");
  });
});
