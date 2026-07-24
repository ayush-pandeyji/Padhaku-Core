# 🔍 Enterprise Search Engine — Architecture & Orchestration

> **Sprint 8 — Enterprise Search API Layer**
> Production-ready search controller, versioned routes (`/api/v1/search`), Zod request validators, standardized API response structures, global error mappings, and vitest suites.

---

## Architecture Overview

```
                      HTTP / API Request
                              │
                              ▼
┌──────────────────────────────────────────────────────────┐
│  SearchRoutes.ts (search.routes.ts)                      │
│  (Hono Routes, authGuard, Rate Limiter, Zod Validation)  │
└─────────────────────────┬────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│  SearchController.ts                                     │
│  (Parses request context, maps DTOs, response builder)   │
└─────────────────────────┬────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│  SearchService.ts                                        │
│  (Orchestrates Authorization, Filter Building, Ranking)  │
└─────────────────────────┬────────────────────────────────┘
                           │ (Injected Engines:
                           │  - RankingEngine, FilterEngine
                           │  - PermissionEngine, CacheManager
                           │  - AnalyticsService, EventDispatcher
                           │  - ConfigurationService, LoggerService)
                           ▼
┌──────────────────────────────────────────────────────────┐
│  SearchRepository.ts                                     │
│  (ISearchRepository — pure data access & provider proxy) │
└─────────────────────────┬────────────────────────────────┘
                          ▼
                  Search Providers
```

---

## API Endpoint Reference

All endpoints are versioned and accessible via `/api/v1/search` (or `/v1/search`):

| Method | Endpoint | Description | Role Required |
|---|---|---|---|
| `GET` | `/` | Universal text query search. | Authenticated |
| `POST` | `/` | Text query search with JSON body filters. | Authenticated |
| `GET` | `/entity/:entity` | Search inside a specific entity index type. | Authenticated |
| `GET` | `/suggestions` | Get auto-complete suggestions. | Authenticated |
| `GET` | `/trending` | Get platform-wide trending searches. | Authenticated |
| `GET` | `/recent` | Get user-specific recent searches. | Authenticated |
| `GET` | `/analytics` | Retrieve search metrics and volume status. | Authenticated |
| `GET` | `/health` | Check search providers connectivity health. | Authenticated |
| `POST`| `/reindex` | Re-index a specific entity ID. | `admin` |
| `POST`| `/rebuild` | Trigger complete index rebuild process. | `admin` |
| `POST`| `/index` | Add/Index a new document structure. | `admin` |
| `DELETE`| `/index/:id` | Remove a document from the index. | `admin` |

---

## Request & Response Examples

### 1. Universal Search (POST `/api/v1/search`)

**Request Body**:
```json
{
  "query": "Calculus",
  "filters": {
    "platformId": "padhaku_main",
    "semester": 4
  },
  "options": {
    "limit": 10,
    "offset": 0
  }
}
```

**Response Payload (`SearchResponseDTO`)**:
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "doc_101",
        "title": "Calculus limits & continuity notes",
        "score": 8.5,
        "entityType": "note",
        "payload": {
          "semester": 4,
          "downloadsCount": 42
        }
      }
    ],
    "totalHits": 1,
    "executionTimeMs": 14,
    "cached": false,
    "provider": "d1",
    "pagination": {
      "limit": 10,
      "offset": 0,
      "totalHits": 1,
      "hasMore": false
    },
    "appliedFilters": {
      "platform": "padhaku_main",
      "semester": 4
    },
    "warnings": []
  }
}
```

---

## Error Payloads

Search errors are returned using standardized JSON structures:

```json
{
  "success": false,
  "code": "SEARCH_INVALID_QUERY",
  "message": "Search query term must be provided."
}
```

### Supported HTTP Status Mappings:
* `400 Bad Request`: `SEARCH_INVALID_QUERY` (Query format issues, missing terms).
* `401 Unauthorized`: Authentication missing.
* `403 Forbidden`: `SEARCH_PERMISSION_DENIED` (Access restrictions).
* `503 Service Unavailable`: `SEARCH_REPOSITORY_UNAVAILABLE` (D1 database connection failed).

---

## Developer Guide & Testing

### Running Tests
```bash
npx vitest run backend/apps/worker-api/src/modules/search
```
