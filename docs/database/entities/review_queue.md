# Entity Specification: `review_queue`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-AI-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `review_queue` entity manages human-in-the-loop content review workflows, routing newly created or AI-generated questions and notes to qualified teachers or admins for approval.

---

## Purpose

To enforce quality assurance and human verification before AI or community content is published to students.

---

## Business Responsibilities

- Track content items requiring review, assigned reviewer ID, priority level, review round, and status.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique review task ID |
| `content_id` | `TEXT` | No | None | Valid UUID string | Target content item ID |
| `content_type` | `TEXT` | No | None | Enum: `'question'`, `'note'`, `'study_material'` | Content entity category |
| `assigned_reviewer_id`| `TEXT` | No | None | Valid FK to `users.id` | Reviewer reference (Teacher/Admin) |
| `priority` | `TEXT` | No | `'normal'` | Enum: `'low'`, `'normal'`, `'high'`, `'urgent'` | Task urgency priority |
| `status` | `TEXT` | No | `'pending'` | Enum: `'pending'`, `'under_review'`, `'approved'`, `'rejected'`, `'revision_requested'` | Review lifecycle status |
| `review_round` | `INTEGER` | No | `1` | Positive integer | Iteration round count |
| `reviewer_notes` | `TEXT` | Yes | `NULL` | Feedback comment string | Reviewer feedback notes |
| `submitted_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Queue submission timestamp |
| `reviewed_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Decision completion timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_rq_reviewer`: `assigned_reviewer_id` -> `users(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_rq_reviewer_status`: `(assigned_reviewer_id, status, priority)` — Reviewer queue workspace index.
- `idx_rq_content`: `(content_id, content_type)`

---

## Example Record

```json
{
  "id": "rq-6002-4372-a567-0e02b2c3d062",
  "content_id": "qq-1001-4372-a567-0e02b2c3d051",
  "content_type": "question",
  "assigned_reviewer_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "priority": "high",
  "status": "approved",
  "review_round": 1,
  "reviewer_notes": "Question statement and explanation are mathematically correct.",
  "submitted_at": "2026-07-23T14:00:00Z",
  "reviewed_at": "2026-07-23T14:15:00Z"
}
```
