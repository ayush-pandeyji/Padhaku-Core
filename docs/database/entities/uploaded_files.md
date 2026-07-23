# Entity Specification: `uploaded_files`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Storage-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `uploaded_files` entity acts as the central database metadata registry for all user-uploaded and system-generated files across Padhaku-Core.

---

## Purpose

To manage file upload metadata, uploader attribution, MIME types, file sizes, and cryptographic checksums.

---

## Business Responsibilities

- Store original file name, MIME type, file size, SHA-256 hash, and uploader user reference.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique file metadata ID |
| `uploader_id` | `TEXT` | No | None | Valid FK to `users.id` | Uploader reference |
| `original_name` | `TEXT` | No | None | Max 255 characters | Original file name |
| `file_size_bytes` | `INTEGER` | No | None | Positive integer | File size in bytes |
| `mime_type` | `TEXT` | No | None | Valid MIME type string | File MIME type |
| `file_hash` | `TEXT` | No | None | SHA-256 hex string (64 chars) | Cryptographic file hash |
| `storage_bucket` | `TEXT` | No | `'padhaku-assets'`| Cloudflare R2 bucket name | R2 bucket destination |
| `object_key` | `TEXT` | No | None | R2 path string, max 500 chars | Cloudflare R2 object key |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Upload completion time |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_up_files_uploader`: `uploader_id` -> `users(id)` (`ON DELETE RESTRICT`)

### Unique Constraints
- `uq_up_files_hash`: `(file_hash)`

### Indexes
- `idx_up_files_uploader`: `(uploader_id)`
- `idx_up_files_key`: `(object_key)`

---

## Example Record

```json
{
  "id": "uf-5000-4372-a567-0e02b2c3d080",
  "uploader_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "original_name": "DBMS_Lecture_Notes_Unit1.pdf",
  "file_size_bytes": 3450200,
  "mime_type": "application/pdf",
  "file_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "storage_bucket": "padhaku-notes-vault",
  "object_key": "notes/2026/07/DBMS_Lecture_Notes_Unit1.pdf",
  "created_at": "2026-07-23T10:00:00Z"
}
```
