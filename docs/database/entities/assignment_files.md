# Entity Specification: `assignment_files`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Content-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `assignment_files` entity links PDF attachments, problem specification sheets, or reference documents stored in Cloudflare R2 to parent assignments.

---

## Purpose

To manage attachment file references for assignments.

---

## Business Responsibilities

- Store R2 object key references, original file names, file sizes, and MIME types for assignment attachments.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique attachment ID |
| `assignment_id` | `TEXT` | No | None | Valid FK to `assignments.id` | Parent assignment reference |
| `file_name` | `TEXT` | No | None | Max 255 characters | Display file name |
| `r2_object_key` | `TEXT` | No | None | Max 500 characters | R2 object storage key |
| `file_size_bytes` | `INTEGER` | No | None | Positive integer | File size in bytes |
| `mime_type` | `TEXT` | No | `'application/pdf'` | Valid MIME type string | Media MIME type |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Upload timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_asgn_files_assignment`: `assignment_id` -> `assignments(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_asgn_files_assignment`: `(assignment_id)`

---

## Example Record

```json
{
  "id": "af-8001-4372-a567-0e02b2c3d031",
  "assignment_id": "asgn-8000-4372-a567-0e02b2c3d030",
  "file_name": "DBMS_Assignment_1_Questions.pdf",
  "r2_object_key": "assignments/asgn-8000/DBMS_Assignment_1_Questions.pdf",
  "file_size_bytes": 1420500,
  "mime_type": "application/pdf",
  "created_at": "2026-07-23T10:00:00Z"
}
```
