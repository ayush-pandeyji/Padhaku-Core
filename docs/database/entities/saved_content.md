# Entity Specification: `saved_content`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Administration-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `saved_content` entity tracks offline content packages downloaded by mobile application clients (e.g. offline quiz bundles, downloaded PDF notes) for sync state management.

---

## Purpose

To manage offline content sync status and mobile download entitlements.

---

## Business Responsibilities

- Store student ID, package type, content entity reference, local device storage size, and last sync timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique saved content record ID |
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Student user reference |
| `content_type` | `TEXT` | No | None | Enum: `'note_package'`, `'quiz_bundle'`, `'pdf_digest'` | Offline content category |
| `content_id` | `TEXT` | No | None | Valid UUID string | Target entity ID |
| `device_id` | `TEXT` | No | None | Max 100 characters | Mobile device identifier |
| `package_version` | `INTEGER` | No | `1` | Positive integer | Downloaded bundle version |
| `last_synced_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Sync completion time |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_sc_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_saved_content_device`: `(user_id, device_id, content_type, content_id)`

---

## Example Record

```json
{
  "id": "sc-9001-4372-a567-0e02b2c3d101",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "content_type": "quiz_bundle",
  "content_id": "quiz-1000-4372-a567-0e02b2c3d050",
  "device_id": "android-pixel8-device-42",
  "package_version": 2,
  "last_synced_at": "2026-07-23T14:00:00Z"
}
```
