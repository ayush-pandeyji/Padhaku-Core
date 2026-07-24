# 🔍 Enterprise Search Engine — Padhaku-Core

> **Sprint 1** — Production-ready module scaffold with interfaces, DTOs, extension points, and documentation.
> Search logic, SQL queries, and provider integrations belong to Sprint 2+.

---

## Purpose

The **Enterprise Search Engine** enables platform-wide, role-aware content discovery across all indexed entity types — notes, quizzes, assignments, questions, announcements — with a clean, provider-agnostic architecture.

Core design goals:
- **Provider-agnostic**: Swap between D1 SQL LIKE, Cloudflare Vectorize, Meilisearch, Typesense, or ElasticSearch with zero business logic changes.
- **Security-first**: Every query passes through `PermissionEngine` before results are returned.
- **Observable**: Analytics, events, and cache layers are first-class citizens.
- **Extensible**: Open/Closed Principle — add new providers by implementing `ISearchProvider` only.

---

## Folder Structure

```
src/modules/search/
│
├── analytics/
│   └── SearchAnalytics.ts          # Tracks query latency, CTR, hit counts
│
├── cache/
│   └── SearchCacheManager.ts       # KV-backed result page caching
│
├── controllers/
│   └── SearchController.ts         # Hono request handlers (search, suggest)
│
├── dto/
│   ├── SearchRequestDTO.ts         # Incoming request payload shape
│   ├── SearchResponseDTO.ts        # Outgoing normalized response shape
│   ├── SuggestionDTO.ts            # Auto-completion response
│   ├── RecentSearchDTO.ts          # User search history record
│   └── TrendingSearchDTO.ts        # Trending query statistics record
│
├── events/
│   └── SearchEventDispatcher.ts    # Dispatches index/query system events
│
├── filters/
│   └── SearchFilterEngine.ts       # Translates ISearchFilters → provider clauses
│
├── indexing/
│   └── IndexingService.ts          # Batch/incremental document indexing
│
├── interfaces/
│   ├── ISearchProvider.ts          # Provider contract (search, suggest, index)
│   ├── ISearchResult.ts            # Normalized result shape
│   ├── ISearchQuery.ts             # Query payload with filters and options
│   ├── ISearchFilters.ts           # Structural filter constraints
│   ├── ISearchOptions.ts           # Pagination, fuzziness, ranking options
│   ├── ISearchSuggestion.ts        # Auto-completion suggestion shape
│   ├── ISearchIndex.ts             # Index metadata (count, schema, last sync)
│   ├── IRankingStrategy.ts         # Ranking weight and parameter configuration
│   ├── ISearchAnalytics.ts         # Telemetry payload shape
│   └── ISearchEvent.ts             # Search system event payload
│
├── middlewares/
│   └── SearchMiddleware.ts         # Input sanitization middleware
│
├── permissions/
│   └── PermissionEngine.ts         # RBAC-based result authorization
│
├── providers/
│   ├── D1SearchProvider.ts         # Cloudflare D1 (SQL LIKE) provider
│   ├── VectorizeSearchProvider.ts  # Cloudflare Vectorize (vector) provider
│   ├── MeilisearchSearchProvider.ts # Meilisearch REST provider
│   ├── TypesenseSearchProvider.ts  # Typesense REST provider
│   └── ElasticSearchProvider.ts    # ElasticSearch REST provider
│
├── ranking/
│   └── RankingEngine.ts            # Relevance scoring and result ordering
│
├── repositories/
│   └── SearchRepository.ts         # D1 query log and history persistence
│
├── routes/
│   └── SearchRoutes.ts             # Hono router with auth guard mounting
│
├── services/
│   └── SearchService.ts            # Orchestrates permission → cache → provider → rank
│
├── tests/
│   ├── Controller.test.ts          # Vitest: Controller handler tests
│   ├── Repository.test.ts          # Vitest: Repository log tests
│   ├── Service.test.ts             # Vitest: Service orchestration tests
│   ├── Ranking.test.ts             # Vitest: RankingEngine score order tests
│   ├── Permission.test.ts          # Vitest: PermissionEngine RBAC tests
│   └── Provider.test.ts            # Vitest: All provider stub tests
│
├── types/
│   └── SearchTypes.ts              # SearchEntityType enum, provider type aliases
│
└── README.md                       # This documentation
```

---

## Architecture Overview

### Request Lifecycle

```
HTTP Client
    │
    ▼
┌──────────────────────────────────────────────────────────┐
│  SearchRoutes.ts                                          │
│  (Hono router — auth guard + Zod body validation)        │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  SearchController.ts                                      │
│  Extracts principal, maps body → SearchRequestDTO        │
│  Calls SearchService.search(principal, dto)              │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  SearchService.ts                                         │
│  1. Look up SearchCacheManager → return cached if hit    │
│  2. PermissionEngine.authorizeSearch(principal, entity)  │
│  3. SearchFilterEngine.buildFilters(filters)             │
│  4. ISearchProvider.search(query)                        │
│  5. RankingEngine.rank(results, strategy)                │
│  6. SearchRepository.logQuery(userId, query, hits)       │
│  7. SearchCacheManager.set(key, response)                │
│  8. Return SearchResponseDTO                             │
└─────────┬───────────────────────────────────┬────────────┘
          │                                   │
          ▼                                   ▼
┌─────────────────┐               ┌───────────────────────┐
│ SearchRepository│               │ ISearchProvider        │
│ (D1 logs)       │               │ D1 / Vectorize /      │
└─────────────────┘               │ Meilisearch / Typesense│
                                  │ / ElasticSearch        │
                                  └───────────┬────────────┘
                                              │
                                              ▼
                                  ┌───────────────────────┐
                                  │ Database / Index       │
                                  │ D1, Vectorize, REST    │
                                  └───────────────────────┘
```

### Communication Summary

| Layer | Responsibility |
|---|---|
| **Controller** | Parse HTTP request, validate DTO, call Service |
| **Service** | Orchestrate permissions, cache, filters, provider, ranking |
| **Repository** | Persist query logs and history to D1 |
| **Provider** | Execute actual search against specific backend |
| **Database** | D1 SQL / Vectorize index / external REST endpoint |

---

## Extension Points

### Adding a New Provider

1. Create `providers/YourProvider.ts`
2. Implement `ISearchProvider`:
   ```typescript
   export class YourProvider implements ISearchProvider {
     public name = 'your-provider';
     public async search(query: ISearchQuery): Promise<ISearchResult[]> { ... }
     public async suggest(term: string): Promise<ISearchSuggestion[]> { ... }
     public async indexDocument(...): Promise<void> { ... }
     public async deleteDocument(...): Promise<void> { ... }
     public async getIndexInfo(...): Promise<ISearchIndex | null> { ... }
   }
   ```
3. Register in `SearchRoutes.ts` by passing instance to `createSearchRoutes(provider)`.

**Zero changes required** to the Controller, Service, or Repository.

### Registered Providers (Sprint 1 stubs, Sprint 2+ implementation)

| Provider | Class | Backend |
|---|---|---|
| `d1` | `D1SearchProvider` | Cloudflare D1 (SQL LIKE) |
| `vectorize` | `VectorizeSearchProvider` | Cloudflare Vectorize |
| `meilisearch` | `MeilisearchSearchProvider` | Meilisearch REST API |
| `typesense` | `TypesenseSearchProvider` | Typesense REST API |
| `elasticsearch` | `ElasticSearchProvider` | ElasticSearch REST API |

---

## Dependencies

| Dependency | Version | Purpose |
|---|---|---|
| `hono` | `^4.x` | HTTP routing and context |
| `zod` | `^3.x` | Schema validation |
| `@cloudflare/workers-types` | `^4.x` | D1Database, KV typings |
| `vitest` | `^2.x` | Unit testing framework |

---

## Future Roadmap

### Sprint 2 — Search Implementation
- Implement D1 SQL LIKE search with tokenized field matching.
- Implement Cloudflare Vectorize embedding-based semantic search.
- Implement search analytics persistence to D1.
- Implement KV-backed cache with configurable TTL.

### Sprint 3 — Performance & Ranking
- Implement BM25 scoring engine in `RankingEngine`.
- Implement per-field weight tuning (title × 3, content × 1).
- Add Cloudflare Workers AI embedding generation pipeline.

### Sprint 4 — Enterprise Features
- Multi-tenant index isolation.
- RBAC ownership filter enforcement in `PermissionEngine`.
- Faceted filtering in `SearchFilterEngine` (subject, date range, author).
- Query spell correction and suggestion ranking.

### Sprint 5 — Observability
- Integrate with Cloudflare Analytics Engine.
- Build trending search aggregation job.
- A/B ranking strategy experiments.
