# Entity Specification: `assignments`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Content-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `assignments` entity represents homework tasks, problem sets, or subjective project assignments created by teachers for students or batches.

---

## Purpose

To manage student assignment tasks, due dates, grading policies, and submission windows.

---

## Business Responsibilities

- Store assignment title, description, max marks, due dates, and grading policy.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique assignment ID |
| `title` | `TEXT` | No | None | 2 to 200 characters | Assignment headline |
| `description` | `TEXT` | Yes | `NULL` | Markdown description text | Assignment instructions |
| `creator_id` | `TEXT` | No | None | Valid FK to `users.id` | Teacher/Admin creator |
| `subject_id` | `TEXT` | No | None | Valid FK to `subjects.id` | Subject reference |
| `due_at` | `TEXT` | No | None | ISO 8601 UTC timestamp | Submission deadline |
| `available_from` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Release start timestamp |
| `max_marks` | `INTEGER` | No | `100` | Positive integer (1..1000) | Maximum achievable score |
| `grading_type` | `TEXT` | No | `'auto'` | Enum: `'auto'`, `'manual'`, `'ungraded'` | Grading policy |
| `status` | `TEXT` | No | `'draft'` | Enum: `'draft'`, `'published'`, `'closed'` | Lifecycle status |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'` | Target product scope |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Modification timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_assignments_creator`: `creator_id` -> `users(id)` (`ON DELETE RESTRICT`)
- `fk_assignments_subject`: `subject_id` -> `subjects(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_assignments_subject_due`: `(subject_id, due_at)`

---

## Example Record

```json
{
  "id": "asgn-8000-4372-a567-0e02b2c3d030",
  "title": "DBMS Assignment 1: Relational Algebra & SQL Queries",
  "description": "Solve all 5 SQL problem sets attached...",
  "creator_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "subject_id": "subj-6000-4372-a567-0e02b2c3d015",
  "due_at": "2026-08-10T23:59:59Z",
  "available_from": "2026-07-23T10:00:00Z",
  "max_marks": 50,
  "grading_type": "manual",
  "status": "published",
  "product_id": "PORTAL",
  "created_at": "2026-07-23T10:00:00Z",
  "updated_at": "2026-07-23T10:00:00Z"
}
```
