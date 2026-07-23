# Entity Specification: `magazines`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Content-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `magazines` entity manages monthly or bi-weekly educational PDF digest publications (e.g. Padhaku Monthly Exam Digest, Monthly Current Affairs Compendium).

---

## Purpose

To publish structured monthly PDF editions and downloadable study e-books.

---

## Business Responsibilities

- Store magazine title, issue month/year, cover image R2 link, PDF download R2 link, and page count.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique magazine issue ID |
| `title` | `TEXT` | No | None | 2 to 150 characters | Edition title |
| `issue_month` | `INTEGER` | No | None | Integer (1..12) | Issue month number |
| `issue_year` | `INTEGER` | No | None | Integer (2020..2035) | Issue publication year |
| `cover_image_key` | `TEXT` | Yes | `NULL` | R2 object key | Cover image reference |
| `pdf_object_key` | `TEXT` | No | None | R2 object key | Full PDF document reference |
| `file_size_bytes` | `INTEGER` | No | None | Positive integer | PDF file size |
| `is_free` | `INTEGER` | No | `1` | Enum: `0` (pro), `1` (free) | Access tier restriction |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Indexes
- `idx_magazines_issue`: `(issue_year DESC, issue_month DESC)`

---

## Example Record

```json
{
  "id": "mag-9200-4372-a567-0e02b2c3d042",
  "title": "Padhaku Competitive Digest - July 2026",
  "issue_month": 7,
  "issue_year": 2026,
  "cover_image_key": "magazines/covers/2026_07.webp",
  "pdf_object_key": "magazines/pdf/2026_07_digest.pdf",
  "file_size_bytes": 12450000,
  "is_free": 1,
  "created_at": "2026-07-01T00:00:00Z"
}
```
