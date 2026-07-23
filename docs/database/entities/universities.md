# Entity Specification: `universities`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `universities` entity represents degree-granting universities, central educational boards (e.g. CBSE, ICSE), or state technical boards. It provides the top-level institutional mapping for higher education and K-12 curricula in Padhaku-Core.

---

## Purpose

To organize higher education and secondary board taxonomy, enabling students to select their official university/board for tailored curriculum mapping.

---

## Business Responsibilities

- Store canonical names, short codes, and state/country locations for academic boards and universities.
- Act as parent entity for affiliated colleges (`colleges`) and programs (`programs`).

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique university identifier |
| `name` | `TEXT` | No | None | 2 to 200 characters | Official university/board name |
| `code` | `TEXT` | No | None | Uppercase alphanumeric, 2 to 20 chars | Unique short code (e.g. `AKTU`, `CBSE`) |
| `type` | `TEXT` | No | `'university'` | Enum: `'university'`, `'board'`, `'institute'` | Type classification |
| `state` | `TEXT` | Yes | `NULL` | State name, max 100 chars | Geographic state location |
| `country` | `TEXT` | No | `'IN'` | ISO 3166-1 alpha-2 code | Country code |
| `website_url` | `TEXT` | Yes | `NULL` | Valid URL, max 300 chars | Official portal URL |
| `is_active` | `INTEGER` | No | `1` | Enum: `0` (inactive), `1` (active) | Active status flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Modification timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Unique Constraints
- `uq_universities_code`: `(code)`

### Indexes
- `idx_universities_code`: `(code)`
- `idx_universities_type`: `(type, state)`

---

## Business Rules

1. **Unique Short Code**: Short codes like `AKTU`, `VTU`, `CBSE` must be globally unique.
2. **Edge Cache Candidate**: University list is slow-changing reference data, aggressively cached in Cloudflare KV.

---

## Lifecycle

1. **Creation**: Admin registers university/board.
2. **Update**: Metadata updated by content team.

---

## Security Considerations

- Publicly readable endpoint (`GET /api/v1/academics/universities`).

---

## Example Record

```json
{
  "id": "univ-1000-4372-a567-0e02b2c3d010",
  "name": "Dr. A.P.J. Abdul Kalam Technical University",
  "code": "AKTU",
  "type": "university",
  "state": "Uttar Pradesh",
  "country": "IN",
  "website_url": "https://aktu.ac.in",
  "is_active": 1,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```
