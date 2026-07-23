# Entity Specification: `permissions`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `permissions` entity defines granular authorization primitives (e.g. `questions:create`, `quizzes:approve`, `users:read`) within Padhaku-Core. Permissions are mapped to roles via role-permission junctions.

---

## Purpose

To provide fine-grained, policy-driven security checks across API routes and backend Worker services.

---

## Business Responsibilities

- Store discrete permission actions and resource targets.
- Standardize permission format (`<resource>:<action>`).

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique surrogate primary key |
| `key` | `TEXT` | No | None | Format: `<resource>:<action>`, max 100 chars | Unique permission string |
| `module` | `TEXT` | No | None | Lowercase, max 50 chars | Target domain/module |
| `description` | `TEXT` | Yes | `NULL` | Max 255 characters | Human explanation of permission |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Record creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Unique Constraints
- `uq_permissions_key`: `(key)`

### Indexes
- `idx_permissions_module`: `(module)`

---

## Business Rules

1. **Permission Syntax**: Must adhere to `<resource>:<action>` format (e.g., `content:publish`).
2. **Immutable Keys**: Permission keys cannot be updated once created to avoid security regression.

---

## Lifecycle

1. **Creation**: System migrations register new permission keys during feature deployment.
2. **Deletion**: Obsolete permissions removed via migration scripts.

---

## Security Considerations

- Permissions are cached at Cloudflare edge Workers during JWT token evaluation.

---

## Future Expansion

- Contextual permission attributes (ABAC conditions JSON).

---

## Example Record

```json
{
  "id": "perm-1111-4372-a567-0e02b2c3d002",
  "key": "questions:approve",
  "module": "content",
  "description": "Ability to approve submitted question items in the review queue",
  "created_at": "2026-01-01T00:00:00Z"
}
```
