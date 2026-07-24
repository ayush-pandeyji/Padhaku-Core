# 🔍 Enterprise Search Engine Infrastructure — Padhaku-Core

> **Sprint 1 & Architecture Improvements** — Enterprise-grade search infrastructure, provider factory, multi-layer cache abstraction, event bus, universal entity adapters, and D1 migration schemas.

---

## Architecture Overview

```
                      HTTP / API Request
                              │
                              ▼
┌──────────────────────────────────────────────────────────┐
│  SearchRoutes.ts                                          │
│  (Hono Router — Auth Guard + Zod Validation)             │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  SearchController.ts                                      │
│  Extracts AuthPrincipal & SearchRequestDTO               │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│  SearchService.ts                                         │
│  Orchestrates Permission Engine, Cache, & Provider        │
└────────┬───────────────────┬────────────────────┬────────┘
         │                   │                    │
         ▼                   ▼                    ▼
┌─────────────────┐  ┌───────────────┐   ┌──────────────────────┐
│CacheManager     │  │PermissionEngine│  │SearchProviderFactory │
│(KV/Redis/Mem/Edge)││(RBAC Filters) │   │(D1/Vectorize/Typesense│
└─────────────────┘  └───────────────┘   │/Meili/Elastic/OpenS) │
                                         └──────────┬───────────┘
                                                    │
                                                    ▼
                                         ┌──────────────────────┐
                                         │ ISearchProvider      │
                                         │ Implementation       │
                                         └──────────────────────┘
```

---

## Provider Flow

The application never instantiates search providers directly. All provider requests flow through `SearchProviderFactory`.

```
SearchService ───> SearchProviderFactory.getProvider(config.SEARCH_PROVIDER)
                           │
    ┌──────────────────────┼──────────────────────┬──────────────────────┐
    ▼                      ▼                      ▼                      ▼
D1SearchProvider  VectorizeProvider     TypesenseProvider      OpenSearchProvider
 (Cloudflare D1)  (Workers Vectorize)     (REST API)            (AWS/OpenSearch)
```

Supported Providers:
1. **Cloudflare D1 (`d1`)**: Default SQL relational & full-text match engine.
2. **Cloudflare Vectorize (`vectorize`)**: Embedding vector similarity search.
3. **Typesense (`typesense`)**: Fast REST-based search engine.
4. **Meilisearch (`meilisearch`)**: Typo-tolerant REST search engine.
5. **ElasticSearch (`elasticsearch`)**: High-scale enterprise cluster.
6. **OpenSearch (`opensearch`)**: AWS OpenSearch cluster backend.

---

## Cache Architecture Flow

The caching layer decouples business logic from Cloudflare KV via `ICacheProvider`.

```
SearchCacheManager ───> CacheManager ───> ICacheProvider Implementation
                                                │
         ┌───────────────────┬──────────────────┼──────────────────┐
         ▼                   ▼                  ▼                  ▼
  KVCacheProvider    RedisCacheProvider MemoryCacheProvider EdgeCacheProvider
  (Cloudflare KV)     (Upstash/Redis)    (In-Memory/Tests)  (HTML Edge Cache)
```

---

## Event-Driven Indexing Architecture Flow

```
Domain Events (Publish/Update/Delete)
       │
       ▼
SearchEventDispatcher.dispatch(event)
       │
       ▼
ISearchEventSubscriber ───> Adapter.toSearchDocument(entity) ───> Provider.index(doc)
```

Supported Event Topics (`SearchEventType`):
- `ContentPublished`
- `ContentUpdated`
- `ContentDeleted`
- `TeacherUpdated`
- `StudentUpdated`
- `AssignmentUpdated`
- `QuizUpdated`
- `QuestionUpdated`
- `MagazineUpdated`
- `CurrentAffairsUpdated`

---

## Database Diagram & Schema (D1 Migrations)

### 1. `search_index` (`0016_create_search_index.sql`)
Primary catalog table storing unified search documents.

```
+---------------------+--------------+---------------------------------------+
| Field               | Type         | Description                           |
+---------------------+--------------+---------------------------------------+
| id                  | TEXT (PK)    | Unique search document ID             |
| entity_type         | TEXT         | Domain type (note, quiz, teacher, etc)|
| entity_id           | TEXT         | Foreign ID in source module           |
| platform_id         | TEXT         | Tenant/Platform scope                 |
| title               | TEXT         | Document title                        |
| description         | TEXT         | Short summary                         |
| keywords            | TEXT         | Tag keywords                          |
| searchable_content  | TEXT         | Combined searchable body text         |
| subject             | TEXT         | Academic subject taxonomy             |
| branch              | TEXT         | Engineering/Academic branch           |
| semester            | INTEGER      | Academic semester                     |
| language            | TEXT         | ISO Language code (default 'en')      |
| tags                | TEXT         | JSON tags array                       |
| visibility          | TEXT         | public, private, restricted, internal |
| status              | TEXT         | active, draft, archived, deleted      |
| author_id           | TEXT         | Author user ID                        |
| popularity_score    | REAL         | Rating/View popularity weight         |
| created_at          | TEXT         | ISO Created timestamp                 |
| updated_at          | TEXT         | ISO Updated timestamp                 |
| deleted_at          | TEXT         | Soft delete timestamp                 |
| search_version      | INTEGER      | Index schema version                  |
| vector_id           | TEXT         | Vectorize embedding ID placeholder    |
+---------------------+--------------+---------------------------------------+
```

Indexes: `idx_search_index_entity`, `idx_search_index_platform`, `idx_search_index_status_visibility`, `idx_search_index_subject_branch`, `idx_search_index_popularity`, `idx_search_index_deleted`.

### 2. `search_query_logs` (`0017_create_search_query_logs.sql`)
Telemetry table recording query latency, device info, and hit counts for analytics.

### 3. `search_keywords` (`0018_create_search_keywords.sql`)
Aggregated keywords table backing autocomplete suggestions and trending topics.

---

## Universal Entity Adapter Pattern

To register any domain entity with the search engine, implement `ISearchableEntity`:

```typescript
import { BaseSearchableEntityAdapter } from './adapters/ISearchableEntity';
import { SearchDocument } from './models/SearchDocument';

export class CustomEntitySearchAdapter extends BaseSearchableEntityAdapter<MyDomainModel> {
  public getEntityType(): string {
    return 'custom_entity';
  }
  public getEntityId(entity: MyDomainModel): string {
    return entity.id;
  }
  public toSearchDocument(entity: MyDomainModel): SearchDocument {
    return {
      id: `custom_${entity.id}`,
      entityType: this.getEntityType(),
      entityId: entity.id,
      platformId: entity.platformId,
      title: entity.title,
      content: entity.body,
      searchableContent: `${entity.title} ${entity.body}`,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
```

Pre-built adapters provided:
- `NoteSearchAdapter`
- `AssignmentSearchAdapter`
- `TeacherSearchAdapter`
- `StudentSearchAdapter`
- `CurrentAffairsSearchAdapter`
- `MagazineSearchAdapter`

---

## Configuration Guide

Environment configuration flags in `wrangler.jsonc` or environment bindings:

```jsonc
"vars": {
  "SEARCH_PROVIDER": "d1",           // d1 | vectorize | typesense | meilisearch | elasticsearch | opensearch
  "SEARCH_CACHE_PROVIDER": "kv",     // kv | redis | memory | edge
  "SEARCH_ANALYTICS": "true",        // Enable telemetry logging
  "SEARCH_EVENTS": "true",           // Enable event bus listener
  "SEARCH_SUGGESTIONS": "true",      // Enable auto-completion
  "SEARCH_TRENDING": "true",         // Enable trending queries
  "SEARCH_INDEXING": "true"          // Enable indexing pipeline
}
```

---

## Future Vector & AI Search Roadmap

### Vector Search Architecture
- Embedding generation via Cloudflare Workers AI (`@cf/baai/bge-base-en-v1.5`).
- Vector storage & ANN lookup via Cloudflare Vectorize.
- Combined Hybrid Search: BM25 score (D1) + Cosine similarity (Vectorize) via reciprocal rank fusion (RRF).

### Multi-Modal AI Features
- Automated OCR text extraction for uploaded PDFs & image notes.
- Voice transcript indexing for audio lectures.
- Automated AI query expansion & spell correction.

---

## Developer & Extension Guide

### Running Type Checks & Tests
```bash
npm run typecheck
npm run lint
npx vitest run src/modules/search/tests
```
