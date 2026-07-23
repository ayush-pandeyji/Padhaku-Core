# Entity Specification: `system_settings`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Administration-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `system_settings` entity stores global platform configuration parameters, dynamic runtime feature toggles, maintenance mode flags, and operational parameters.

---

## Purpose

To manage dynamic runtime platform settings without requiring code deployments.

---

## Business Responsibilities

- Store configuration key, JSON payload value, description, and modification audit timestamps.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `key` | `TEXT` | No | None | Lowercase `snake_case`, max 100 chars | Unique configuration key (Primary Key) |
| `value_json` | `TEXT` | No | None | Valid JSON payload string | Configuration value payload |
| `description` | `TEXT` | Yes | `NULL` | Max 255 characters | Explanation of setting |
| `updated_by` | `TEXT` | Yes | `NULL` | Valid FK to `users.id` | Admin who updated setting |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Modification timestamp |

---

## Relationships

### Primary Key
- `key` (Natural Key)

### Indexes
- `idx_sys_settings_key`: `(key)`

---

## Example Record

```json
{
  "key": "maintenance_mode",
  "value_json": "{\"enabled\": false, \"message\": \"System under maintenance until 04:00 UTC\"}",
  "description": "Global maintenance mode trigger for mobile & web clients",
  "updated_by": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "updated_at": "2026-07-01T00:00:00Z"
}
```
