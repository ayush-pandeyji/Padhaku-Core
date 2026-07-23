# Entity Specification: `teachers`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Academics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `teachers` entity extends the root identity table (`users`) with educator-specific profiles, subject qualifications, institution affiliations, and content authorship counts.

---

## Purpose

To manage teacher profile details, verification badges, expert credentials, and author attribution for questions and notes.

---

## Business Responsibilities

- Store educator bio, qualification degree, affiliated institution, and verification status.
- Link 1-to-1 with parent `users` account identity.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Primary Key & Foreign Key to `users.id` |
| `institution_name` | `TEXT` | Yes | `NULL` | Max 150 characters | Affiliated school/college/coaching |
| `qualification` | `TEXT` | Yes | `NULL` | Max 100 characters | Highest degree (e.g. M.Tech, Ph.D) |
| `bio` | `TEXT` | Yes | `NULL` | Max 500 characters | Educator bio summary |
| `verification_status` | `TEXT` | No | `'unverified'` | Enum: `'unverified'`, `'verified'`, `'expert'` | Verification tier |
| `content_count` | `INTEGER` | No | `0` | Non-negative integer | Total content items published |
| `is_public` | `INTEGER` | No | `1` | Enum: `0`, `1` | Public profile visibility flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `user_id` (Foreign Key to `users.id`)

### Foreign Keys
- `fk_teachers_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_teachers_verification`: `(verification_status, is_public)`

---

## Example Record

```json
{
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "institution_name": "IET Lucknow",
  "qualification": "M.Tech in Computer Science",
  "bio": "Assistant Professor with 8+ years experience in DBMS and Operating Systems.",
  "verification_status": "expert",
  "content_count": 142,
  "is_public": 1,
  "created_at": "2026-01-15T10:30:00Z"
}
```
