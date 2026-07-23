# Entity Specification: `activity_logs`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Administration-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `activity_logs` entity tracks student and user platform activity streams (e.g., "Completed Quiz #42", "Bookmarked DBMS Notes", "Unlocked Badge Streak Master") rendered on user activity feeds and parent dashboards.

---

## Purpose

To power user activity streams and parent/guardian progress feed updates in Padhaku Juniors.

---

## Business Responsibilities

- Store activity title, activity type, user ID, icon key, relative action link, and timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique activity log ID |
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Target user reference |
| `activity_type` | `TEXT` | No | None | Enum: `'quiz_completed'`, `'note_read'`, `'badge_unlocked'`, `'assignment_submitted'` | Activity category |
| `title` | `TEXT` | No | None | 2 to 150 characters | Display activity string |
| `action_url` | `TEXT` | Yes | `NULL` | Relative link URL | Deep link target |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Activity timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Foreign Keys
- `fk_act_logs_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_act_logs_user_date`: `(user_id, created_at DESC)` — Rapid feed query.

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000101",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "activity_type": "quiz_completed",
  "title": "Completed DBMS Mid-Term Mock Assessment with 88% score",
  "action_url": "/quizzes/results/res-1003-4372-a567-0e02b2c3d053",
  "created_at": "2026-07-23T14:30:42Z"
}
```
