# Entity Specification: `quizzes`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Assessment-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `quizzes` entity represents timed assessments, mock tests, and subject quizzes served to students across Padhaku platform products.

---

## Purpose

To manage quiz assessment metadata, duration, total marks, passing thresholds, and availability windows.

---

## Business Responsibilities

- Define quiz titles, time limits, scoring metrics, shuffle flags, and scheduling.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique quiz identifier |
| `title` | `TEXT` | No | None | 2 to 200 characters | Quiz title |
| `description` | `TEXT` | Yes | `NULL` | Max 500 characters | Quiz summary/instructions |
| `creator_id` | `TEXT` | No | None | Valid FK to `users.id` | Quiz author/curator |
| `subject_id` | `TEXT` | No | None | Valid FK to `subjects.id` | Primary subject reference |
| `duration_minutes` | `INTEGER` | No | `30` | Positive integer (1..300) | Duration limit in minutes |
| `total_marks` | `INTEGER` | No | `100` | Positive integer (1..1000) | Total max marks |
| `pass_marks` | `INTEGER` | No | `40` | Positive integer (1..total_marks) | Passing score threshold |
| `shuffle_questions` | `INTEGER` | No | `1` | Enum: `0`, `1` | Randomize question order flag |
| `show_instant_results` | `INTEGER` | No | `1` | Enum: `0`, `1` | Display score upon submit |
| `status` | `TEXT` | No | `'draft'` | Enum: `'draft'`, `'published'`, `'closed'` | Quiz lifecycle status |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'`, `'COMPETITIVE'` | Target product scope |
| `start_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Quiz window open time |
| `end_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Quiz window close time |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_quizzes_creator`: `creator_id` -> `users(id)` (`ON DELETE RESTRICT`)
- `fk_quizzes_subject`: `subject_id` -> `subjects(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_quizzes_subject_status`: `(subject_id, status)`

---

## Example Record

```json
{
  "id": "quiz-1000-4372-a567-0e02b2c3d050",
  "title": "DBMS Mid-Term Mock Assessment 2026",
  "description": "Timed mock exam covering SQL, ER diagrams, and Normalization.",
  "creator_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "subject_id": "subj-6000-4372-a567-0e02b2c3d015",
  "duration_minutes": 45,
  "total_marks": 50,
  "pass_marks": 20,
  "shuffle_questions": 1,
  "show_instant_results": 1,
  "status": "published",
  "product_id": "PORTAL",
  "start_at": "2026-07-23T00:00:00Z",
  "end_at": "2026-08-31T23:59:59Z",
  "created_at": "2026-07-23T10:00:00Z"
}
```
