# Entity Specification: `semesters`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `semesters` entity represents chronological academic terms or grade levels (e.g. Semester 1 to 8 for B.Tech; Class 9, Class 10, Class 11, Class 12 for K-12).

---

## Purpose

To organize subjects, study materials, and student progress tracking by academic term.

---

## Business Responsibilities

- Define term sequence numbers (1, 2, 3...) and display labels (e.g. "Semester 5", "Class 11").
- Map terms to parent `programs` or academic streams.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique semester ID |
| `program_id` | `TEXT` | No | None | Valid FK to `programs.id` | Parent program reference |
| `sequence_number` | `INTEGER` | No | None | Positive integer (1..12) | Sequential term index |
| `title` | `TEXT` | No | None | 2 to 50 characters | Term display name (e.g. "Semester 3") |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_semesters_program`: `program_id` -> `programs(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_semesters_program_seq`: `(program_id, sequence_number)`

### Indexes
- `idx_semesters_program`: `(program_id, sequence_number)`

---

## Example Record

```json
{
  "id": "sem-5000-4372-a567-0e02b2c3d014",
  "program_id": "prog-3000-4372-a567-0e02b2c3d012",
  "sequence_number": 5,
  "title": "Semester 5",
  "created_at": "2026-01-01T00:00:00Z"
}
```
