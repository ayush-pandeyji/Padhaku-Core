# Entity Specification: `page_views`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Analytics-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `page_views` entity captures web and mobile screen view navigation logs across product surfaces.

---

## Purpose

To monitor application traffic flows, screen retention, and page drop-off analytics.

---

## Business Responsibilities

- Store route path, page title, user ID, referral source, screen duration, and timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique page view ID |
| `user_id` | `TEXT` | Yes | `NULL` | FK to `users.id` | User reference |
| `route_path` | `TEXT` | No | None | URL path string (e.g. `/subjects/dbms/notes`) | Route endpoint path |
| `product_id` | `TEXT` | No | `'PORTAL'` | Enum: `'PORTAL'`, `'JUNIORS'`, `'COMPETITIVE'` | Target product scope |
| `referrer_url` | `TEXT` | Yes | `NULL` | Referrer URL string | Previous page/external referrer |
| `duration_ms` | `INTEGER` | Yes | `NULL` | Positive integer | Time spent on page in ms |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | View timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Indexes
- `idx_pv_route_date`: `(route_path, created_at)`
- `idx_pv_user`: `(user_id, created_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000092",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "route_path": "/notes/b-tree-indexing-and-storage-engine-mechanics",
  "product_id": "PORTAL",
  "referrer_url": "/subjects/dbms",
  "duration_ms": 720000,
  "created_at": "2026-07-23T14:20:00Z"
}
```
