# Entity Specification: `bookmarks`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Administration-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `bookmarks` entity manages user saved items, favorite questions, bookmarked notes, and custom study lists.

---

## Purpose

To allow students to save educational content items for quick review and revision.

---

## Business Responsibilities

- Link student user ID to bookmarked entity (note, question, current affairs) and store optional user folder tag.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique bookmark ID |
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Student user reference |
| `target_entity_type`| `TEXT` | No | None | Enum: `'note'`, `'question'`, `'study_material'`, `'current_affairs'` | Bookmarked entity type |
| `target_entity_id` | `TEXT` | No | None | Valid UUID string | Target entity primary key |
| `folder_name` | `TEXT` | No | `'default'` | Max 50 characters | Custom user collection label |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_bm_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_bookmarks_user_target`: `(user_id, target_entity_type, target_entity_id)`

### Indexes
- `idx_bm_user_folder`: `(user_id, folder_name)`

---

## Example Record

```json
{
  "id": "bm-9000-4372-a567-0e02b2c3d100",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "target_entity_type": "note",
  "target_entity_id": "note-7000-4372-a567-0e02b2c3d020",
  "folder_name": "DBMS Quick Revision",
  "created_at": "2026-07-23T14:20:00Z"
}
```
