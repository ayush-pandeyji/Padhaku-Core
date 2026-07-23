# Entity Specification: `streaks`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Gamification-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `streaks` entity maintains materialized student learning streak state, tracking active streak length, longest streak record, freeze protections available, and last active date.

---

## Purpose

To provide instant, zero-computation streak status reads for student dashboards and gamification engines.

---

## Business Responsibilities

- Store current streak, longest streak, available streak freezes, and last active date.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `student_id` | `TEXT` | No | None | Primary Key & Valid FK to `users.id` | Student user reference |
| `current_streak` | `INTEGER` | No | `0` | Non-negative integer | Active continuous streak in days |
| `longest_streak` | `INTEGER` | No | `0` | Non-negative integer | All-time highest streak record |
| `streak_freezes_available`| `INTEGER` | No | `1` | Integer (0..5) | Available streak freeze shields |
| `last_active_date` | `TEXT` | Yes | `NULL` | ISO 8601 Date (`YYYY-MM-DD`) | Date of last qualifying action |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Modification timestamp |

---

## Relationships

### Primary Key
- `student_id` (Foreign Key to `users.id`)

### Foreign Keys
- `fk_streaks_student`: `student_id` -> `users(id)` (`ON DELETE CASCADE`)

---

## Example Record

```json
{
  "student_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "current_streak": 14,
  "longest_streak": 28,
  "streak_freezes_available": 2,
  "last_active_date": "2026-07-23",
  "updated_at": "2026-07-23T14:30:42Z"
}
```
