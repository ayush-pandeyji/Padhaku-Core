# Entity Specification: `leaderboard_snapshots`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Gamification-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `leaderboard_snapshots` entity stores pre-calculated periodic leaderboard rankings (weekly, monthly, or subject-level) for fast UI rendering.

---

## Purpose

To offload real-time leaderboard aggregation scans from production database queries.

---

## Business Responsibilities

- Store student rank, total XP, period key (e.g. `2026-W30`), product scope, and snapshot timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique snapshot entry ID |
| `period_key` | `TEXT` | No | None | Format: `YYYY-Www` or `YYYY-MM` | Period string (e.g. `2026-W30`) |
| `student_id` | `TEXT` | No | None | Valid FK to `users.id` | Student reference |
| `rank_position` | `INTEGER` | No | None | Positive integer (1..1000) | Leaderboard rank position |
| `total_xp` | `INTEGER` | No | None | Non-negative integer | Accumulated XP for period |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'`, `'COMPETITIVE'` | Target product scope |
| `calculated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Snapshot calculation time |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_lb_student`: `student_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_lb_period_rank`: `(period_key, product_id, rank_position ASC)` — Rapid leaderboard fetch.

---

## Example Record

```json
{
  "id": "lb-7004-4372-a567-0e02b2c3d074",
  "period_key": "2026-W30",
  "student_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "rank_position": 3,
  "total_xp": 1450,
  "product_id": "PORTAL",
  "calculated_at": "2026-07-23T00:00:00Z"
}
```
