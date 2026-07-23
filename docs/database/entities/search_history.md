# Entity Specification: `search_history`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Analytics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `search_history` entity stores student search queries executed across the platform's full-text and semantic search engines.

---

## Purpose

To track popular search keywords, zero-result queries, and content search telemetry for search optimization.

---

## Business Responsibilities

- Store search query text, user ID, result count returned, selected result ID, and timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique search query ID |
| `user_id` | `TEXT` | Yes | `NULL` | FK to `users.id` | Student user reference |
| `query_text` | `TEXT` | No | None | Raw search query string | Query text entered |
| `result_count` | `INTEGER` | No | `0` | Non-negative integer | Total results returned |
| `selected_entity_id`| `TEXT` | Yes | `NULL` | Valid UUID string | Entity ID clicked from search results |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Search execution timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Indexes
- `idx_search_text`: `(query_text)`
- `idx_search_user`: `(user_id, created_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000091",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "query_text": "B+ tree indexing DBMS notes",
  "result_count": 14,
  "selected_entity_id": "note-7000-4372-a567-0e02b2c3d020",
  "created_at": "2026-07-23T14:15:00Z"
}
```
