# Entity Specification: `students`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `students` entity extends `users` with learner-specific profile attributes, target exam focus, current academic year/semester, subscription plan, and streak indicators.

---

## Purpose

To manage student learning preferences, academic targets, and subscription entitlements.

---

## Business Responsibilities

- Store academic enrollment details (program, branch, college, target exam).
- Track active learning streak and subscription tier (free, pro, premium).
- Link 1-to-1 with parent `users` account identity.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Primary Key & Foreign Key to `users.id` |
| `university_id` | `TEXT` | Yes | `NULL` | FK to `universities.id` | Enrolled university/board reference |
| `college_id` | `TEXT` | Yes | `NULL` | FK to `colleges.id` | Enrolled college reference |
| `program_id` | `TEXT` | Yes | `NULL` | FK to `programs.id` | Enrolled program reference |
| `branch_id` | `TEXT` | Yes | `NULL` | FK to `branches.id` | Enrolled branch reference |
| `current_semester` | `INTEGER` | Yes | `1` | Positive integer (1..12) | Current enrolled term |
| `target_exam` | `TEXT` | Yes | `NULL` | Max 50 characters (e.g. `GATE`, `JEE_MAIN`, `UPSC`) | Primary competitive exam goal |
| `subscription_tier` | `TEXT` | No | `'free'` | Enum: `'free'`, `'pro'`, `'premium'` | Active subscription plan tier |
| `streak_count` | `INTEGER` | No | `0` | Non-negative integer | Active learning streak in days |
| `last_active_date` | `TEXT` | Yes | `NULL` | ISO 8601 Date (`YYYY-MM-DD`) | Date of last recorded activity |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `user_id` (Foreign Key to `users.id`)

### Foreign Keys
- `fk_students_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)
- `fk_students_university`: `university_id` -> `universities(id)` (`ON DELETE SET NULL`)
- `fk_students_college`: `college_id` -> `colleges(id)` (`ON DELETE SET NULL`)

### Indexes
- `idx_students_subscription`: `(subscription_tier)`
- `idx_students_target_exam`: `(target_exam)`

---

## Example Record

```json
{
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "university_id": "univ-1000-4372-a567-0e02b2c3d010",
  "college_id": "col-2000-4372-a567-0e02b2c3d011",
  "program_id": "prog-3000-4372-a567-0e02b2c3d012",
  "branch_id": "br-4000-4372-a567-0e02b2c3d013",
  "current_semester": 5,
  "target_exam": "GATE_CS",
  "subscription_tier": "pro",
  "streak_count": 14,
  "last_active_date": "2026-07-23",
  "created_at": "2026-01-15T10:30:00Z"
}
```
