# Entity Specification: `roles`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `roles` entity defines access control roles within Padhaku-Core. It forms the backbone of the platform's Role-Based Access Control (RBAC) mechanism, grouping permissions that can be assigned to users globally or within specific product contexts.

---

## Purpose

To manage authorization roles (e.g. `super_admin`, `content_reviewer`, `teacher`, `student`, `parent`) and control user capabilities across platform tools and APIs.

---

## Business Responsibilities

- Maintain canonical role definitions and human-readable descriptions.
- Enforce unique role slugs across the ecosystem.
- Distinguish between system-defined immutable roles and custom administrator roles.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique surrogate primary key |
| `name` | `TEXT` | No | None | 2 to 50 characters | Human-readable role name |
| `slug` | `TEXT` | No | None | Lowercase `snake_case`, max 50 chars | Unique machine identifier |
| `description` | `TEXT` | Yes | `NULL` | Max 255 characters | Detailed explanation of role scope |
| `is_system` | `INTEGER` | No | `0` | Enum: `0` (custom), `1` (system) | System role flag (cannot be deleted) |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Record creation timestamp |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Record last modification timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- None

### Unique Constraints
- `uq_roles_slug`: `(slug)`

### Indexes
- `idx_roles_slug`: `(slug)` — Fast authorization lookup.

---

## Business Rules

1. **System Immutability**: Roles marked `is_system = 1` cannot be deleted or have their slugs changed.
2. **Slug Formatting**: Slugs must be strict lowercase snake_case (e.g., `content_admin`).

---

## Lifecycle

1. **Creation**: System deployment seeds core roles; admins can create custom roles.
2. **Update**: Admin updates description or role name.
3. **Deletion**: Custom roles can be deleted if no active assignments exist.

---

## Security Considerations

- Modifying `roles` requires `super_admin` privilege.
- Role changes are logged to `audit_log`.

---

## Future Expansion

- Hierarchical role inheritance (`parent_role_id`).

---

## Example Record

```json
{
  "id": "role-7890-4372-a567-0e02b2c3d001",
  "name": "Content Admin",
  "slug": "content_admin",
  "description": "Full access to review, approve, and publish educational content",
  "is_system": 1,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```
