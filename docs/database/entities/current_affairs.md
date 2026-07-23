# Entity Specification: `current_affairs`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Content-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `current_affairs` entity stores daily news updates, editorial summaries, and current affairs briefs curated for competitive exam preparation (e.g. UPSC, SSC, Banking).

---

## Purpose

To deliver daily educational news summaries and current affairs quizzes.

---

## Business Responsibilities

- Store daily news headline, category, markdown body summary, publication date, and tags.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique current affairs item ID |
| `title` | `TEXT` | No | None | 2 to 200 characters | News headline title |
| `category` | `TEXT` | No | `'national'` | Enum: `'national'`, `'international'`, `'economy'`, `'science'`, `'sports'`, `'environment'` | News domain topic |
| `content_markdown` | `TEXT` | No | None | Markdown content string | Full article summary text |
| `published_date` | `TEXT` | No | None | ISO 8601 Date (`YYYY-MM-DD`) | Publication date |
| `tags_json` | `TEXT` | No | `'[]'` | Valid JSON array of tag strings | Search and topic tags |
| `is_featured` | `INTEGER` | No | `0` | Enum: `0`, `1` | Featured headline flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Indexes
- `idx_current_affairs_date`: `(published_date, category)`

---

## Example Record

```json
{
  "id": "ca-9100-4372-a567-0e02b2c3d041",
  "title": "ISRO Launches Next-Gen Climate Monitoring Satellite",
  "category": "science",
  "content_markdown": "ISRO has successfully launched...",
  "published_date": "2026-07-23",
  "tags_json": "[\"ISRO\", \"Space\", \"Climate\"]",
  "is_featured": 1,
  "created_at": "2026-07-23T06:00:00Z"
}
```
