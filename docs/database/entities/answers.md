# Entity Specification: `answers`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Assessment-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `answers` entity stores granular item-level responses submitted by a student during a quiz attempt (e.g. selected option, entered text, correctness flag, time taken).

---

## Purpose

To record question-level student answers for autograding, detailed item analysis, and diagnostic feedback.

---

## Business Responsibilities

- Capture student answer selection, autograded correctness flag, awarded marks, and item time spent.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique answer record ID |
| `attempt_id` | `TEXT` | No | None | Valid FK to `quiz_attempts.id` | Parent quiz attempt reference |
| `question_id` | `TEXT` | No | None | Valid FK to `quiz_questions.id` | Target question reference |
| `selected_option_id` | `TEXT` | Yes | `NULL` | FK to `question_options.id` | Selected option reference (MCQ) |
| `submitted_text` | `TEXT` | Yes | `NULL` | User input string | Entered answer (integer/fill-in) |
| `is_correct` | `INTEGER` | Yes | `NULL` | Enum: `0` (false), `1` (true) | Autograded correctness flag |
| `marks_awarded` | `INTEGER` | No | `0` | Signed integer | Marks earned (positive or negative) |
| `time_spent_seconds` | `INTEGER` | No | `0` | Non-negative integer | Seconds spent on this question |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Submission timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7 — time-ordered append performance)

### Foreign Keys
- `fk_ans_attempt`: `attempt_id` -> `quiz_attempts(id)` (`ON DELETE CASCADE`)
- `fk_ans_question`: `question_id` -> `quiz_questions(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_ans_attempt`: `(attempt_id)` — High-volume attempt lookup.

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000051",
  "attempt_id": "018f4a2b-7c10-7000-8000-000000000050",
  "question_id": "qq-1001-4372-a567-0e02b2c3d051",
  "selected_option_id": "qo-1002-4372-a567-0e02b2c3d052",
  "submitted_text": null,
  "is_correct": 1,
  "marks_awarded": 4,
  "time_spent_seconds": 42,
  "created_at": "2026-07-23T14:10:00Z"
}
```
