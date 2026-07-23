# Entity Specification: `xp_ledger`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Gamification-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `xp_ledger` entity records transactional changes to student experience points (XP) and Padhaku Coins earned through learning activities, quiz completions, and daily streaks.

---

## Purpose

To provide an auditable, transactional ledger for student XP and reward point transactions.

---

## Business Responsibilities

- Record XP amount earned or spent, action context, student ID, and description.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique ledger entry ID (time-ordered) |
| `student_id` | `TEXT` | No | None | Valid FK to `users.id` | Student reference |
| `xp_amount` | `INTEGER` | No | None | Non-zero integer (e.g. `+50`, `-100`) | XP point delta |
| `action_type` | `TEXT` | No | None | Enum: `'quiz_complete'`, `'daily_streak'`, `'badge_unlock'`, `'reward_redeem'` | Action trigger category |
| `reference_id` | `TEXT` | Yes | `NULL` | Valid entity UUID | Context entity ID (attempt/badge ID) |
| `description` | `TEXT` | Yes | `NULL` | Max 200 characters | Human activity description |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Transaction timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Foreign Keys
- `fk_xp_student`: `student_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_xp_student_date`: `(student_id, created_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000070",
  "student_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "xp_amount": 100,
  "action_type": "quiz_complete",
  "reference_id": "018f4a2b-7c10-7000-8000-000000000050",
  "description": "Scored 88% on DBMS Mid-Term Mock Assessment",
  "created_at": "2026-07-23T14:30:42Z"
}
```
