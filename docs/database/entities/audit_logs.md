# Entity Specification: `audit_logs`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Administration-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `audit_logs` entity provides an immutable, append-only system audit log recording all administrative actions, entity mutations, authentication security events, and system configuration modifications.

---

## Purpose

To ensure regulatory compliance, security traceability, and operational accountability across Padhaku-Core.

---

## Business Responsibilities

- Capture actor ID, actor type (`USER`, `AGENT`, `SYSTEM`), mutation action, target entity type/ID, anonymized before/after JSON state snapshots, client IP address, and timestamp.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique audit event ID (time-ordered) |
| `actor_id` | `TEXT` | No | None | Valid User/Agent ID | Performing actor reference |
| `actor_type` | `TEXT` | No | `'USER'` | Enum: `'USER'`, `'AGENT'`, `'SYSTEM'` | Actor classification |
| `action` | `TEXT` | No | None | Enum: `'CREATE'`, `'READ'`, `'UPDATE'`, `'DELETE'`, `'PUBLISH'`, `'APPROVE'`, `'REJECT'` | Action executed |
| `target_entity_type`| `TEXT` | No | None | Entity class name (e.g. `questions`) | Target table/entity |
| `target_entity_id` | `TEXT` | No | None | Valid UUID string | Target entity primary key |
| `before_state_json` | `TEXT` | Yes | `NULL` | Valid JSON string | Entity state prior to mutation |
| `after_state_json` | `TEXT` | Yes | `NULL` | Valid JSON string | Entity state post mutation |
| `ip_address` | `TEXT` | Yes | `NULL` | Valid IPv4/IPv6 string | Origin IP address |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Audit event timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7 — time-ordered append performance)

### Indexes
- `idx_audit_target`: `(target_entity_type, target_entity_id)`
- `idx_audit_actor`: `(actor_id, created_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000100",
  "actor_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "actor_type": "USER",
  "action": "APPROVE",
  "target_entity_type": "questions",
  "target_entity_id": "qq-1001-4372-a567-0e02b2c3d051",
  "before_state_json": "{\"status\": \"in_review\"}",
  "after_state_json": "{\"status\": \"approved\"}",
  "ip_address": "49.207.210.45",
  "created_at": "2026-07-23T14:15:00Z"
}
```
