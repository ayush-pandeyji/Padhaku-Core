# Entity Specification: `note_versions`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Content-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `note_versions` entity stores an immutable historical log of note revisions for auditability, version rollback, and editor comparison within Padhaku-Core.

---

## Purpose

To preserve complete historical snapshots of notes whenever significant content modifications are committed.

---

## Business Responsibilities

- Capture full markdown snapshots, author IDs, change summaries, and version numbers.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique note version ID |
| `note_id` | `TEXT` | No | None | Valid FK to `notes.id` | Parent note reference |
| `version` | `INTEGER` | No | None | Positive integer | Version sequence number |
| `content_markdown` | `TEXT` | No | None | Markdown content string | Full snapshot markdown text |
| `author_id` | `TEXT` | No | None | Valid FK to `users.id` | Editor author reference |
| `change_summary` | `TEXT` | Yes | `NULL` | Max 255 characters | Human summary of revisions |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Snapshot timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_note_versions_note`: `note_id` -> `notes(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_note_versions_note_ver`: `(note_id, version)`

### Indexes
- `idx_note_versions_note`: `(note_id, version DESC)`

---

## Example Record

```json
{
  "id": "nver-7001-4372-a567-0e02b2c3d021",
  "note_id": "note-7000-4372-a567-0e02b2c3d020",
  "version": 1,
  "content_markdown": "# B+ Tree Indexing\n\nInitial draft...",
  "author_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "change_summary": "Initial note creation",
  "created_at": "2026-01-20T10:00:00Z"
}
```
