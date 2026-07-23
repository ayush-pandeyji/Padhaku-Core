# Entity Specification: `analytics_events`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Analytics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `analytics_events` entity records granular platform telemetry events, user feature interactions, and workflow milestones for product analytics.

---

## Purpose

To store product interaction events, feature adoption signals, and usage telemetry.

---

## Business Responsibilities

- Store event name, user ID, session ID, product vertical, event payload JSON, and timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique event ID (time-ordered) |
| `event_name` | `TEXT` | No | None | Format: `<domain>.<action>`, max 100 chars | Event descriptor string |
| `user_id` | `TEXT` | Yes | `NULL` | FK to `users.id` | Optional authenticated user ID |
| `session_id` | `TEXT` | Yes | `NULL` | FK to `sessions.id` | Optional active session ID |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'`, `'COMPETITIVE'` | Target product scope |
| `payload_json` | `TEXT` | Yes | `'{}'` | Valid JSON string | Event properties payload |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Event timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Indexes
- `idx_events_name_created`: `(event_name, created_at)`
- `idx_events_user`: `(user_id, created_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000090",
  "event_name": "quiz.submitted",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "session_id": "sess-9999-4372-a567-0e02b2c3d003",
  "product_id": "PORTAL",
  "payload_json": "{\"quiz_id\": \"quiz-1000-4372-a567-0e02b2c3d050\", \"score\": 44}",
  "created_at": "2026-07-23T14:30:40Z"
}
```
