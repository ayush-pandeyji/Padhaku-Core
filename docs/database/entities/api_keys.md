# Entity Specification: `api_keys`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `api_keys` entity manages programmatic access tokens for third-party integrations, external system webhooks, developer APIs, and internal service-to-service communication within Padhaku-Core.

---

## Purpose

To authenticate and authorize programmatic API clients with scoped permissions and rate limits.

---

## Business Responsibilities

- Store hashed API key credentials (`key_hash` and `key_prefix`).
- Enforce expiration, revocation, and scope boundaries.
- Track usage telemetry for rate limiting and auditing.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique API key record ID |
| `owner_id` | `TEXT` | No | None | Valid FK to `users.id` | User or service owner reference |
| `name` | `TEXT` | No | None | 2 to 100 characters | Label for key (e.g. "Dev Integration Key") |
| `key_prefix` | `TEXT` | No | None | Exact 8 characters (e.g. `pk_live_`) | Display prefix for identification |
| `key_hash` | `TEXT` | No | None | SHA-256 hash string (64 chars) | Cryptographic hash of secret key |
| `scopes_json` | `TEXT` | No | `'[]'` | Valid JSON array of scope strings | Allowed permission scopes |
| `rate_limit_per_min` | `INTEGER` | No | `60` | Positive integer (1..10000) | Rate limit quota per minute |
| `is_active` | `INTEGER` | No | `1` | Enum: `0` (inactive), `1` (active) | Active status flag |
| `expires_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Expiration time (`NULL` for non-expiring) |
| `last_used_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Last API request timestamp |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_api_keys_owner`: `owner_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_api_keys_hash`: `(key_hash)` — Fast key lookup on incoming requests.
- `idx_api_keys_owner`: `(owner_id)` — Owner dashboard listing.

---

## Business Rules

1. **Secret One-Time Display**: The full secret API key is revealed to the user only once at generation time.
2. **Hashed Verification**: Authenticating API calls performs SHA-256 lookup on `key_hash`.

---

## Lifecycle

1. **Creation**: Key pair generated; prefix + hash stored in D1.
2. **Revocation**: Key deactivated by setting `is_active = 0`.

---

## Security Considerations

- Keys carry minimal scope permissions (`scopes_json`).

---

## Example Record

```json
{
  "id": "key-8888-4372-a567-0e02b2c3d004",
  "owner_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "name": "Production Webhook Key",
  "key_prefix": "pk_live_",
  "key_hash": "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e",
  "scopes_json": "[\"questions:read\", \"quizzes:read\"]",
  "rate_limit_per_min": 120,
  "is_active": 1,
  "expires_at": "2027-01-01T00:00:00Z",
  "last_used_at": "2026-07-23T16:00:00Z",
  "created_at": "2026-01-01T00:00:00Z"
}
```
