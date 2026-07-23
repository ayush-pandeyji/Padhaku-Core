# Entity Specification: `quiz_questions`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Assessment-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `quiz_questions` entity stores individual assessment questions (MCQ, Multi-select, Integer, True/False, Fill-in-the-blank) and maps them to quizzes or standalone question banks.

---

## Purpose

To store question body text, explanations, difficulty ratings, question types, and solution explanations.

---

## Business Responsibilities

- Maintain atomic question text, LaTeX formatting, solution body, difficulty, and review status.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique question ID |
| `subject_id` | `TEXT` | No | None | Valid FK to `subjects.id` | Subject classification reference |
| `topic_id` | `TEXT` | Yes | `NULL` | Valid FK to `topics.id` | Topic reference |
| `question_type` | `TEXT` | No | `'mcq'` | Enum: `'mcq'`, `'multi_select'`, `'integer'`, `'boolean'`, `'subjective'` | Question response format |
| `question_body` | `TEXT` | No | None | Rich text/markdown/LaTeX | Main question statement |
| `solution_explanation`| `TEXT` | Yes | `NULL` | Markdown/LaTeX text | Detailed answer explanation |
| `difficulty` | `TEXT` | No | `'medium'` | Enum: `'easy'`, `'medium'`, `'hard'`, `'expert'` | Difficulty level |
| `marks` | `INTEGER` | No | `4` | Positive integer (1..50) | Marks awarded for correct response |
| `negative_marks` | `INTEGER` | No | `1` | Non-negative integer (0..10) | Marks deducted for incorrect response |
| `source` | `TEXT` | No | `'teacher'` | Enum: `'teacher'`, `'ai_generated'`, `'imported'` | Content generation origin |
| `status` | `TEXT` | No | `'approved'` | Enum: `'draft'`, `'in_review'`, `'approved'`, `'rejected'` | Quality review status |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_qq_subject`: `subject_id` -> `subjects(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_qq_subject_difficulty`: `(subject_id, difficulty, status)`
- `idx_qq_type`: `(question_type)`

---

## Example Record

```json
{
  "id": "qq-1001-4372-a567-0e02b2c3d051",
  "subject_id": "subj-6000-4372-a567-0e02b2c3d015",
  "topic_id": "top-100-4372-a567-0e02b2c3d099",
  "question_type": "mcq",
  "question_body": "Which normal form deals with Transitive Dependency?",
  "solution_explanation": "Third Normal Form (3NF) requires that no non-prime attribute is transitively dependent on the primary key.",
  "difficulty": "easy",
  "marks": 4,
  "negative_marks": 1,
  "source": "teacher",
  "status": "approved",
  "created_at": "2026-01-20T10:00:00Z"
}
```
