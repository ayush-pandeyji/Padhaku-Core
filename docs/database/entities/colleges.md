# Entity Specification: `colleges`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `colleges` entity stores affiliated colleges, institutes, or individual schools operating under a parent university or education board.

---

## Purpose

To enable college-level student grouping, batch management, and campus-specific analytics.

---

## Business Responsibilities

- Link individual campuses to parent `universities`.
- Maintain college location, code, and affiliation verification status.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique college identifier |
| `university_id` | `TEXT` | No | None | Valid FK to `universities.id` | Parent university reference |
| `name` | `TEXT` | No | None | 2 to 200 characters | Official college name |
| `code` | `TEXT` | Yes | `NULL` | Alphanumeric, max 20 chars | College code |
| `city` | `TEXT` | No | None | City name, max 100 chars | City location |
| `state` | `TEXT` | No | None | State name, max 100 chars | State location |
| `is_verified` | `INTEGER` | No | `1` | Enum: `0` (unverified), `1` (verified) | Institutional verification flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_colleges_university`: `university_id` -> `universities(id)` (`ON DELETE RESTRICT`)

### Indexes
- `idx_colleges_university`: `(university_id)`
- `idx_colleges_location`: `(state, city)`

---

## Business Rules

1. **Mandatory University Link**: Every college must belong to a valid parent `university_id`.

---

## Lifecycle

1. **Creation**: Added by admin or crowd-sourced student onboarding (marked `is_verified = 0` until verified).

---

## Example Record

```json
{
  "id": "col-2000-4372-a567-0e02b2c3d011",
  "university_id": "univ-1000-4372-a567-0e02b2c3d010",
  "name": "Institute of Engineering and Technology",
  "code": "IET-LKO",
  "city": "Lucknow",
  "state": "Uttar Pradesh",
  "is_verified": 1,
  "created_at": "2026-01-01T00:00:00Z"
}
```
