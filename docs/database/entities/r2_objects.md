# Entity Specification: `r2_objects`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Storage-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `r2_objects` entity maps physical Cloudflare R2 object store lifecycle properties (presigned URL grants, public CDN access, content disposition, ETag checksums).

---

## Purpose

To track Cloudflare R2 physical storage lifecycle states, CDN caching flags, and presigned URL access authorizations.

---

## Business Responsibilities

- Store R2 key, bucket name, ETag, HTTP content-type header, CDN cache TTL, and public access status.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique R2 object record ID |
| `file_id` | `TEXT` | No | None | Valid FK to `uploaded_files.id` | Associated uploaded file reference |
| `bucket_name` | `TEXT` | No | `'padhaku-assets'`| Cloudflare R2 bucket name | Target R2 storage bucket |
| `object_key` | `TEXT` | No | None | R2 key path, max 500 chars | Cloudflare R2 object key |
| `etag` | `TEXT` | No | None | HTTP ETag header string | Object checksum ETag |
| `content_disposition` | `TEXT` | No | `'inline'` | Enum: `'inline'`, `'attachment'` | HTTP disposition header |
| `is_public` | `INTEGER` | No | `0` | Enum: `0` (private presigned), `1` (public CDN) | Public access flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_r2_obj_file`: `file_id` -> `uploaded_files(id)` (`ON DELETE CASCADE`)

### Unique Constraints
- `uq_r2_bucket_key`: `(bucket_name, object_key)`

---

## Example Record

```json
{
  "id": "r2obj-5001-4372-a567-0e02b2c3d081",
  "file_id": "uf-5000-4372-a567-0e02b2c3d080",
  "bucket_name": "padhaku-notes-vault",
  "object_key": "notes/2026/07/DBMS_Lecture_Notes_Unit1.pdf",
  "etag": "\"68b329da9893e34099c7d8ad5cb9c940\"",
  "content_disposition": "inline",
  "is_public": 0,
  "created_at": "2026-07-23T10:00:01Z"
}
```
