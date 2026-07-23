# Entity Specification: `subjects`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `subjects` entity represents top-level academic disciplines (e.g., Data Structures & Algorithms, Database Management Systems, Physics, Organic Chemistry) across all educational product verticals.

---

## Purpose

To anchor educational content, questions, notes, and progress analytics around standard course subjects.

---

## Business Responsibilities

- Store subject titles, subject codes, target product scope, and active status.
- Act as taxonomic parent for chapters/topics (`topics`).

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique subject ID |
| `name` | `TEXT` | No | None | 2 to 100 characters | Full subject title |
| `code` | `TEXT` | No | None | Uppercase code, max 20 chars | Unique short code (e.g. `KCS501`, `PHY_11`) |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'`, `'COMPETITIVE'`, `'GOVT'` | Target product scope |
| `icon_url` | `TEXT` | Yes | `NULL` | Valid URL, max 500 chars | Icon image stored in R2 |
| `is_active` | `INTEGER` | No | `1` | Enum: `0`, `1` | Active status flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Last modification timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Unique Constraints
- `uq_subjects_code_product`: `(code, product_id)`

### Indexes
- `idx_subjects_product_active`: `(product_id, is_active)` — Fast catalog queries.

---

## Example Record

```json
{
  "id": "subj-6000-4372-a567-0e02b2c3d015",
  "name": "Database Management Systems",
  "code": "KCS501",
  "product_id": "PORTAL",
  "icon_url": "https://assets.padhaku.app/icons/dbms.png",
  "is_active": 1,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```
