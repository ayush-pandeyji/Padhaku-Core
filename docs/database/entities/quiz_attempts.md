# Entity Specification: `quiz_attempts`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Assessment-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `quiz_attempts` entity tracks a student's execution session of a quiz, including start time, submission time, duration, status, score, and attempt sequence.

---

## Purpose

To record student quiz execution instances and timing metrics.

---

## Business Responsibilities

- Capture attempt state (`in_progress`, `submitted`, `timed_out`, `abandoned`), overall score, percentage, and time spent.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique attempt ID (time-ordered) |
| `quiz_id` | `TEXT` | No | None | Valid FK to `quizzes.id` | Target quiz reference |
| `student_id` | `TEXT` | No | None | Valid FK to `users.id` | Student user reference |
| `attempt_number` | `INTEGER` | No | `1` | Positive integer (1..10) | Attempt iteration count |
| `status` | `TEXT` | No | `'in_progress'` | Enum: `'in_progress'`, `'submitted'`, `'timed_out'`, `'abandoned'` | Session execution state |
| `time_spent_seconds` | `INTEGER` | No | `0` | Non-negative integer | Duration spent in seconds |
| `total_score` | `INTEGER` | Yes | `NULL` | Integer | Total marks earned |
| `percentage` | `REAL` | Yes | `NULL` | Float (0.00..100.00) | Calculated score percentage |
| `started_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Start timestamp |
| `submitted_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Submission timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7 — time-ordered append performance)

### Foreign Keys
- `fk_qa_quiz`: `quiz_id` -> `quizzes(id)` (`ON DELETE RESTRICT`)
- `fk_qa_student`: `student_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_qa_student_quiz`: `(student_id, quiz_id, attempt_number)`
- `idx_qa_status_started`: `(status, started_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000050",
  "quiz_id": "quiz-1000-4372-a567-0e02b2c3d050",
  "student_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "attempt_number": 1,
  "status": "submitted",
  "time_spent_seconds": 1840,
  "total_score": 44,
  "percentage": 88.0,
  "started_at": "2026-07-23T14:00:00Z",
  "submitted_at": "2026-07-23T14:30:40Z"
}
```
