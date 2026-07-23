# Entity Specification: `notifications`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Notifications-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `notifications` entity stores in-app notifications delivered to users across web and mobile platforms.

---

## Purpose

To manage in-app alert messages, read/unread status, and action deep links.

---

## Business Responsibilities

- Store notification title, body, type, target user ID, read status, and deep link URL.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique notification ID |
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Target recipient user |
| `type` | `TEXT` | No | `'system'` | Enum: `'dpp_reminder'`, `'assignment_due'`, `'quiz_result'`, `'system_alert'`, `'streak_warning'` | Notification classification |
| `title` | `TEXT` | No | None | 2 to 150 characters | Notification title |
| `body` | `TEXT` | No | None | Max 500 characters | Message body text |
| `action_url` | `TEXT` | Yes | `NULL` | Deep link / relative URL | App action deep link |
| `is_read` | `INTEGER` | No | `0` | Enum: `0` (unread), `1` (read) | Read indicator flag |
| `read_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Read timestamp |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7 — time-ordered append performance)

### Foreign Keys
- `fk_notif_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_notif_user_read`: `(user_id, is_read, created_at DESC)` — Rapid inbox listing query.

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000080",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "type": "quiz_result",
  "title": "DBMS Quiz Results Ready!",
  "body": "You scored 88% on your DBMS Mid-Term Mock Assessment.",
  "action_url": "/quizzes/results/res-1003-4372-a567-0e02b2c3d053",
  "is_read": 0,
  "read_at": null,
  "created_at": "2026-07-23T14:30:45Z"
}
```
