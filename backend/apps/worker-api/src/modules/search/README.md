# 🔍 Enterprise Search Engine — Architecture & Orchestration

> **Sprint 4 — Enterprise Search Service Layer**
> Production-ready search orchestration service, dependency injection, normalization layer, standardized responses, caching integration, analytics, event dispatcher, and unit test suites.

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
                           │ (Injected Engines:
                           │  - RankingEngine, FilterEngine
                           │  - PermissionEngine, CacheManager
                           │  - AnalyticsService, EventDispatcher
                           │  - ConfigurationService, LoggerService)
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

## Dependency Graph

The `SearchService` delegates tasks to specialized, injected engines adhering to **SOLID principles** and **Clean Architecture**:

* **SearchRepository**: Interacts with the active database provider and handles SQL logs.
* **RankingEngine**: Re-scores and sorts matching search documents.
* **FilterEngine**: Transforms abstract query arguments into provider filters.
* **PermissionEngine**: Authorizes searches and post-filters results per principal.
* **CacheManager**: Handles transient cache storage to avoid redundant DB reads.
* **AnalyticsService**: Tracks start/completion telemetry and search volume.
* **SearchEventDispatcher**: Publishes system-wide search and indexing events.
* **ConfigurationService**: Loads environment bindings and settings.
* **LoggerService**: Dispatches structured JSON system logs.

---

## Search Workflow

```
Receive Request 
      │
      ▼
Validate Request (Throws SearchInvalidQueryError if query is empty)
      │
      ▼
Normalize Search Text (Trim, strip accents, unicode normalize, lowercase)
      │
      ▼
Load Configuration (Retrieve active provider and feature toggles)
      │
      ▼
Check Permissions (Verify principal scopes using PermissionEngine)
      │
      ▼
Apply Filters (Assemble provider filters via FilterEngine)
      │
      ▼
Check Cache (Check CacheManager for identical query & filters key)
      ├─── [Cache Hit] ───────► (Record Analytics, Event -> Return Standardized Response)
      └─── [Cache Miss] ──────┐
                              ▼
                        Call Repository (Execute search query through SearchRepository)
                              │
                              ▼
                        Filter Results (Exclude entries not permitted by PermissionEngine)
                              │
                              ▼
                        Rank Results (Sort and score entries via RankingEngine)
                              │
                              ▼
                        Generate Metadata (Calculate execution latency and pagination)
                              │
                              ▼
                        Record Analytics (Track query latency and result volume)
                              │
                              ▼
                        Dispatch Events (Publish SearchCompleted or SearchFailed)
                              │
                              ▼
                        Return Standardized Response (SearchResponseDTO)
```

---

## Standardized Search Response (SearchResponseDTO)

Every response complies with `SearchResponseDTO` structuring the payload:

* **results**: Slice of matched and authorized `ISearchResult` array.
* **totalHits**: Total matched documents before page pagination.
* **latencyMs / executionTimeMs**: Round-trip orchestration performance duration.
* **cached**: Boolean indicating whether results came from CacheManager.
* **provider**: Active provider string identifier.
* **pagination**: Page offsets, limits, and indicator if more results exist.
* **appliedFilters**: Filter fields applied to the database provider.
* **warnings**: Diagnostic list (e.g. security-filtered content notes).
* **Future Placeholders**:
  * `suggestionsPlaceholder` for next-word/semantic suggestions.
  * `diagnosticsPlaceholder` for query plans and debugging.
  * `futureSemanticScorePlaceholder` for vector distance scores.
  * `futureAiRecommendationsPlaceholder` for AI-personalized matches.

---

## Business & Orchestration Rules

1. **Zero SQL in Services**: The Service Layer orchestrates and contains zero SQL statements.
2. **Strict Auth Post-Filtering**: If the user does not have permission to view a specific document returned by the search provider, the service strips it from the results.
3. **No Direct Provider Coupling**: `SearchService` communicates solely with `SearchRepository` and never directly touches `ISearchProvider` or D1 bindings.

---

## Future Integrations Roadmap

### 1. Future AI & Recommendation Integration
* **Recommendation Generator**: Integrates within the search workflow after query completion. Emits the matched result IDs to a recommendation pipeline to suggest similar resources.
* **AI Search Summaries**: Generates real-time contextual summaries of search result snippets via Gemini API integrations.

### 2. Future Vector / Semantic Search Integration
* **Embeddings Hook**: Converts normalized query text into dense vector representations (`@cf/baai/bge-base-en-v1.5`) before checking the repository.
* **Hybrid Search Ranking**: Merges BM25 keyword matching scores with Vector cosine-similarity distance metric scores using Reciprocal Rank Fusion (RRF) inside `RankingEngine`.

---

## Developer Guide & Testing

### Running Tests
```bash
npx vitest run src/modules/search/tests
```
