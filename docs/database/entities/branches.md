# Entity Specification: `branches`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `branches` entity represents academic specializations or streams (e.g. Computer Science & Engineering, Information Technology, Mechanical Engineering, PCB, PCM) under a program.

---

## Purpose

To map specific academic streams within degree programs for specialized syllabus distribution.

---

## Business Responsibilities

- Link specialization branches to their parent `programs`.
- Store branch title and official code abbreviation.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique branch ID |
| `program_id` | `TEXT` | No | None | Valid FK to `programs.id` | Parent program reference |
| `name` | `TEXT` | No | None | 2 to 100 characters | Full branch name |
| `code` | `TEXT` | No | None | Uppercase code, max 20 chars | Branch code (e.g. `CSE`, `ECE`, `ME`) |
| `is_active` | `INTEGER` | No | `1` | Enum: `0`, `1` | Active status flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_branches_program`: `program_id` -> `programs(id)` (`ON DELETE RESTRICT`)

### Unique Constraints
- `uq_branches_program_code`: `(program_id, code)`

### Indexes
- `idx_branches_program`: `(program_id)`

---

## Example Record

```json
{
  "id": "br-4000-4372-a567-0e02b2c3d013",
  "program_id": "prog-3000-4372-a567-0e02b2c3d012",
  "name": "Computer Science and Engineering",
  "code": "CSE",
  "is_active": 1,
  "created_at": "2026-01-01T00:00:00Z"
}
```
