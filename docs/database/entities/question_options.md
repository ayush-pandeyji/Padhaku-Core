# Entity Specification: `question_options`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Assessment-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `question_options` entity defines candidate multiple-choice options attached to a `quiz_questions` item.

---

## Purpose

To store option text, option position ordering, and correctness flags for autograded questions.

---

## Business Responsibilities

- Store option text, LaTeX formatting, option sequence index (A, B, C, D), and correctness flag (`is_correct`).

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique option ID |
| `question_id` | `TEXT` | No | None | Valid FK to `quiz_questions.id` | Parent question reference |
| `option_text` | `TEXT` | No | None | Text / Markdown / LaTeX | Display option text |
| `option_index` | `INTEGER` | No | `1` | Integer (1..10) | Sequence index (1=A, 2=B...) |
| `is_correct` | `INTEGER` | No | `0` | Enum: `0` (false), `1` (true) | Correct answer flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_qo_question`: `question_id` -> `quiz_questions(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_qo_question`: `(question_id, option_index)`

---

## Example Record

```json
{
  "id": "qo-1002-4372-a567-0e02b2c3d052",
  "question_id": "qq-1001-4372-a567-0e02b2c3d051",
  "option_text": "3NF (Third Normal Form)",
  "option_index": 3,
  "is_correct": 1,
  "created_at": "2026-01-20T10:00:00Z"
}
```
