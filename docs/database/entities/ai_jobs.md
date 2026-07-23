# Entity Specification: `ai_jobs`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-AI-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `ai_jobs` entity manages background processing tasks triggered when educational content is generated, enriched, vector-indexed, or validated by autonomous AI agents (Hermes system).

---

## Purpose

To provide an idempotent background job queue for async AI workflows.

---

## Business Responsibilities

- Store job type (`ai_enrichment`, `vector_embedding`, `deduplication_check`), status, worker agent ID, retries, and error logs.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique job identifier (time-ordered) |
| `target_entity_type`| `TEXT` | No | None | Enum: `'question'`, `'note'`, `'study_material'`, `'quiz'` | Target entity type |
| `target_entity_id` | `TEXT` | No | None | Valid UUID string | Target entity primary key |
| `job_type` | `TEXT` | No | None | Enum: `'ai_enrichment'`, `'vector_embedding'`, `'deduplication_check'`, `'auto_grade'` | Specific AI processing job |
| `status` | `TEXT` | No | `'pending'` | Enum: `'pending'`, `'running'`, `'succeeded'`, `'failed'`, `'skipped'` | Queue status |
| `assigned_worker_id`| `TEXT` | Yes | `NULL` | Worker/Agent string ID | Worker isolate identifier |
| `retry_count` | `INTEGER` | No | `0` | Non-negative integer (0..5) | Retry attempts count |
| `max_retries` | `INTEGER` | No | `3` | Positive integer | Max allowed retries |
| `error_message` | `TEXT` | Yes | `NULL` | Error traceback string | Failure log details |
| `payload_json` | `TEXT` | Yes | `'{}'` | Valid JSON string | Input job context payload |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Enqueue timestamp |
| `started_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Worker execution start |
| `completed_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Completion timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Indexes
- `idx_ai_jobs_queue`: `(status, created_at)` — High-frequency Worker polling index.
- `idx_ai_jobs_target`: `(target_entity_type, target_entity_id)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000060",
  "target_entity_type": "question",
  "target_entity_id": "qq-1001-4372-a567-0e02b2c3d051",
  "job_type": "vector_embedding",
  "status": "succeeded",
  "assigned_worker_id": "hermes-agent-worker-02",
  "retry_count": 0,
  "max_retries": 3,
  "error_message": null,
  "payload_json": "{\"model\": \"text-embedding-004\", \"dimensions\": 768}",
  "created_at": "2026-07-23T14:30:00Z",
  "started_at": "2026-07-23T14:30:01Z",
  "completed_at": "2026-07-23T14:30:03Z"
}
```
