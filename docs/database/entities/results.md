# Entity Specification: `results`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Assessment-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `results` entity stores materialized assessment scorecards, percentile rankings, accuracy statistics, and rank metrics calculated upon quiz or assignment completion.

---

## Purpose

To provide fast, pre-computed scorecard rendering and student performance analytics.

---

## Business Responsibilities

- Store total correct/incorrect counts, accuracy rate, percentile rank, subject breakdown, and grade status.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique result scorecard ID |
| `attempt_id` | `TEXT` | No | None | Valid FK to `quiz_attempts.id` | Source attempt reference |
| `student_id` | `TEXT` | No | None | Valid FK to `users.id` | Student reference |
| `quiz_id` | `TEXT` | No | None | Valid FK to `quizzes.id` | Quiz reference |
| `total_questions` | `INTEGER` | No | None | Positive integer | Total questions evaluated |
| `correct_count` | `INTEGER` | No | `0` | Non-negative integer | Count of correct items |
| `incorrect_count` | `INTEGER` | No | `0` | Non-negative integer | Count of incorrect items |
| `unattempted_count` | `INTEGER` | No | `0` | Non-negative integer | Count of skipped items |
| `final_score` | `INTEGER` | No | `0` | Signed integer | Final net marks earned |
| `accuracy_percentage`| `REAL` | No | `0.0` | Float (0.00..100.00) | Accuracy rate percentage |
| `percentile_rank` | `REAL` | Yes | `NULL` | Float (0.00..100.00) | Computed cohort percentile |
| `is_passed` | `INTEGER` | No | `0` | Enum: `0` (failed), `1` (passed) | Passing threshold flag |
| `calculated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Scorecard calculation time |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_results_attempt`: `attempt_id` -> `quiz_attempts(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_results_attempt`: `(attempt_id)`

### Indexes
- `idx_results_student`: `(student_id, quiz_id)`
- `idx_results_quiz_score`: `(quiz_id, final_score DESC)` — Leaderboard generation.

---

## Example Record

```json
{
  "id": "res-1003-4372-a567-0e02b2c3d053",
  "attempt_id": "018f4a2b-7c10-7000-8000-000000000050",
  "student_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "quiz_id": "quiz-1000-4372-a567-0e02b2c3d050",
  "total_questions": 12,
  "correct_count": 11,
  "incorrect_count": 1,
  "unattempted_count": 0,
  "final_score": 43,
  "accuracy_percentage": 91.67,
  "percentile_rank": 98.4,
  "is_passed": 1,
  "calculated_at": "2026-07-23T14:30:42Z"
}
```
