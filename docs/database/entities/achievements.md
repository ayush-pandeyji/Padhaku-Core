# Entity Specification: `achievements`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Gamification-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `achievements` entity records unlocked badge instances per student.

---

## Purpose

To store student achievement milestones and unlock timestamps.

---

## Business Responsibilities

- Link student ID to unlocked badge ID and record unlock timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique achievement record ID |
| `student_id` | `TEXT` | No | None | Valid FK to `users.id` | Student reference |
| `badge_id` | `TEXT` | No | None | Valid FK to `badges.id` | Unlocked badge reference |
| `unlocked_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Achievement unlock time |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_ach_student`: `student_id` -> `users(id)` (`ON DELETE CASCADE`)
- `fk_ach_badge`: `badge_id` -> `badges(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_achievements_student_badge`: `(student_id, badge_id)`

---

## Example Record

```json
{
  "id": "ach-7002-4372-a567-0e02b2c3d072",
  "student_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "badge_id": "bdg-7000-4372-a567-0e02b2c3d071",
  "unlocked_at": "2026-07-20T18:00:00Z"
}
```
