# Entity Specification: `programs`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `programs` entity defines academic degree programs or competitive course tracks (e.g. B.Tech, BCA, Class 11-12 JEE Target, UPSC Foundation Track) offered across universities or platforms.

---

## Purpose

To categorize curricula by degree or exam prep program type and duration.

---

## Business Responsibilities

- Store program name, short code, qualification level, and total semester/year duration.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique program ID |
| `name` | `TEXT` | No | None | 2 to 100 characters | Full program title |
| `code` | `TEXT` | No | None | Uppercase code, max 20 chars | Program code (e.g. `BTECH`, `BCA`, `JEE_PREP`) |
| `degree_level` | `TEXT` | No | `'undergraduate'` | Enum: `'school'`, `'undergraduate'`, `'postgraduate'`, `'competitive'` | Qualification level |
| `total_semesters` | `INTEGER` | No | `8` | Positive integer (1..12) | Total semesters/terms |
| `is_active` | `INTEGER` | No | `1` | Enum: `0`, `1` | Active status flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Unique Constraints
- `uq_programs_code`: `(code)`

### Indexes
- `idx_programs_level`: `(degree_level)`

---

## Business Rules

1. **Unique Code**: Program code must be unique across the platform.

---

## Example Record

```json
{
  "id": "prog-3000-4372-a567-0e02b2c3d012",
  "name": "Bachelor of Technology",
  "code": "BTECH",
  "degree_level": "undergraduate",
  "total_semesters": 8,
  "is_active": 1,
  "created_at": "2026-01-01T00:00:00Z"
}
```
