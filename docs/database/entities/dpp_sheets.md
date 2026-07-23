# Entity Specification: `dpp_sheets`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Content-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `dpp_sheets` entity manages Daily Practice Problem (DPP) sheets published daily for students to practice curated question sets.

---

## Purpose

To support daily student practice workflows with scheduled publication dates.

---

## Business Responsibilities

- Store DPP sheet title, scheduled target date, subject reference, difficulty distribution, and status.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique DPP sheet ID |
| `title` | `TEXT` | No | None | 2 to 150 characters | DPP sheet title |
| `subject_id` | `TEXT` | No | None | Valid FK to `subjects.id` | Subject reference |
| `scheduled_date` | `TEXT` | No | None | ISO 8601 Date (`YYYY-MM-DD`) | Target publication date |
| `question_count` | `INTEGER` | No | `10` | Positive integer (1..50) | Total questions included |
| `status` | `TEXT` | No | `'draft'` | Enum: `'draft'`, `'published'`, `'archived'` | Publication status |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'`, `'COMPETITIVE'` | Target product scope |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_dpp_subject`: `subject_id` -> `subjects(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_dpp_date_subject`: `(scheduled_date, subject_id, status)`

---

## Example Record

```json
{
  "id": "dpp-9000-4372-a567-0e02b2c3d040",
  "title": "DPP #42: Normalization & Functional Dependencies",
  "subject_id": "subj-6000-4372-a567-0e02b2c3d015",
  "scheduled_date": "2026-07-24",
  "question_count": 10,
  "status": "published",
  "product_id": "PORTAL",
  "created_at": "2026-07-23T10:00:00Z"
}
```
