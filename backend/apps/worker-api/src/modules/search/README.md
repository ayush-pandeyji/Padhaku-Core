# 🔍 Enterprise Search Engine — Repository & Infrastructure Layer

> **Sprint 3 — Search Repository & Provider Layer**
> Production-ready repository layer, provider abstraction, Cloudflare D1 query execution, batching, error exceptions, structured logging, and unit test suites.

---

## Architecture Overview

```
                      HTTP / API Request
                              │
                              ▼
┌──────────────────────────────────────────────────────────┐
│  SearchController.ts                                      │
│  (Parses request, maps DTOs, returns HTTP response)      │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  SearchService.ts                                         │
│  (Orchestrates Authorization, Filter Building, Ranking)  │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  SearchRepository.ts                                      │
│  (ISearchRepository — pure data access & provider proxy) │
└────────┬──────────────────────────────────┬──────────────┘
         │                                  │
         ▼                                  ▼
┌─────────────────┐               ┌───────────────────────┐
│ Cloudflare D1   │               │ ISearchProvider       │
│ (Query logs,    │               │ Implementation        │
│  Analytics)     │               │ (D1 / Vectorize / etc)│
└─────────────────┘               └───────────┬───────────┘
                                              │
                                              ▼
                                  ┌───────────────────────┐
                                  │ Search Engine Backend │
                                  │ (D1 / Vectorize / REST│
                                  └───────────────────────┘
```

---

## Repository Responsibilities

`SearchRepository` (`src/modules/search/repositories/SearchRepository.ts`) strictly adheres to the Repository Pattern:
- **Zero Business Logic**: Contains no authorization rules, score calculation, or API payload mapping.
- **Provider Abstraction**: Communicates with search backends exclusively through `ISearchProvider`.
- **D1 Telemetry & Query Logging**: Writes query logs to `search_query_logs` and fetches search analytics.
- **Index Lifecycle proxy**: Exposes `createIndexEntry`, `updateIndexEntry`, `deleteIndexEntry`, `bulkIndexEntries`, `bulkDeleteEntries`.

---

## Provider Abstraction & Extension

Every search engine backend implements `ISearchProvider`:

| Provider | Class | Status | Implementation Details |
|---|---|---|---|
| **D1 (relational)** | `D1SearchProvider` | **Active** | Cloudflare D1 SQL LIKE / Prepared Statements / Batching |
| **Vectorize** | `VectorizeSearchProvider` | Placeholder | Throws `SearchProviderNotImplementedError` |
| **Typesense** | `TypesenseSearchProvider` | Placeholder | Throws `SearchProviderNotImplementedError` |
| **Meilisearch** | `MeilisearchSearchProvider` | Placeholder | Throws `SearchProviderNotImplementedError` |
| **ElasticSearch** | `ElasticSearchProvider` | Placeholder | Throws `SearchProviderNotImplementedError` |
| **OpenSearch** | `OpenSearchProvider` | Placeholder | Throws `SearchProviderNotImplementedError` |

---

## Error Handling Strategy

All repository & provider operations translate database/driver errors into standardized `SearchError` exceptions defined in `src/modules/search/errors/SearchErrors.ts`:

- `SearchDatabaseUnavailableError` (503): Database connection or binding is missing.
- `SearchProviderUnavailableError` (503): Active search engine provider is unreachable.
- `SearchRecordNotFoundError` (404): Targeted document record does not exist.
- `SearchDuplicateDocumentError` (409): Unique index constraint violation.
- `SearchIndexUnavailableError` (500): Search index catalog corrupted or uninitialized.
- `SearchMigrationMismatchError` (500): Database migration version mismatch.
- `SearchTimeoutError` (504): Query execution time exceeded maximum limit.
- `SearchConfigurationError` (500): Invalid provider configuration.
- `SearchProviderNotImplementedError` (501): Invoking non-implemented provider method.

---

## Performance & Optimization Strategy

1. **Prepared Statements & SQL Injection Prevention**:
   All D1 queries use parameterized `?` bindings via `db.prepare(sql).bind(...)`.
2. **Chunked Batch Operations**:
   Bulk operations (`bulkIndex`, `bulkDelete`) use `db.batch([...])` chunked in batches of 50 statements to conform to Cloudflare Workers memory and statement limits.
3. **Database Pagination**:
   Queries apply `LIMIT ? OFFSET ?` at the SQL level to prevent loading large result sets into memory.
4. **Soft-Delete Aware Filtering**:
   Queries automatically append `WHERE deleted_at IS NULL` to exclude deleted documents efficiently.
5. **Structured JSON Logging**:
   All operations emit non-sensitive operational telemetry (execution time, result counts, batch size) via `LoggerService`.

---

## Future Providers Roadmap

1. **Sprint 4 — D1 Full-Text Integration**:
   Complete complex keyword matching and multi-column ranking queries in `D1SearchProvider`.
2. **Sprint 5 — Vectorize Semantic Search**:
   Implement vector insertion and nearest-neighbor search in `VectorizeSearchProvider` using Cloudflare Workers AI embeddings (`@cf/baai/bge-base-en-v1.5`).
3. **Sprint 6 — External Engine Adapters**:
   Implement HTTP REST clients for `TypesenseSearchProvider`, `MeilisearchSearchProvider`, and `ElasticSearchProvider`.

---

## Developer Guide & Testing

### Running Tests
```bash
npm run typecheck
npm run lint
npx vitest run src/modules/search/tests
```
