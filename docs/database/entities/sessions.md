# Entity Specification: `sessions`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `sessions` entity tracks authenticated user browser and mobile client sessions. It maintains refresh token state, device metadata, IP origins, and active session expiry.

---

## Purpose

To manage stateful session revocation, multi-device tracking, and secure OAuth2/JWT refresh token rotation.

---

## Business Responsibilities

- Store active refresh tokens securely.
- Enable single sign-out and remote session revocation across devices.
- Track client IP and User-Agent metadata for security anomaly detection.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique session ID |
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Authenticated user reference |
| `refresh_token_hash` | `TEXT` | No | None | SHA-256 hash string (64 chars) | Hashed refresh token payload |
| `device_type` | `TEXT` | No | `'web'` | Enum: `'web'`, `'android'`, `'ios'`, `'desktop'` | Client device family |
| `user_agent` | `TEXT` | Yes | `NULL` | Max 500 characters | Raw browser/app User-Agent |
| `ip_address` | `TEXT` | Yes | `NULL` | Valid IPv4/IPv6 string | Request origin IP address |
| `is_revoked` | `INTEGER` | No | `0` | Enum: `0` (active), `1` (revoked) | Revocation status flag |
| `expires_at` | `TEXT` | No | None | ISO 8601 UTC timestamp | Session expiration timestamp |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Session creation timestamp |
| `last_active_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Last session usage timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- `fk_sessions_user`: `user_id` -> `users(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_sessions_user_status`: `(user_id, is_revoked, expires_at)` — Rapid session validation query.
- `idx_sessions_token_hash`: `(refresh_token_hash)` — Token refresh lookup.

---

## Business Rules

1. **Token Protection**: Plaintext refresh tokens are never stored in the database; only SHA-256 hashes.
2. **Automatic Expiry**: Sessions with `expires_at < datetime('now')` are considered invalid.
3. **Revocation**: Setting `is_revoked = 1` immediately invalidates subsequent refresh requests.

---

## Lifecycle

1. **Creation**: Inserted during successful login/auth challenge.
2. **Update**: `last_active_at` updated on token refresh.
3. **Revocation**: Marked `is_revoked = 1` on logout.
4. **Purge**: Expired/revoked sessions deleted after 30 days by cron worker.

---

## Security Considerations

- IP and device telemetry facilitate suspicious location login alerts.

---

## Future Expansion

- Geographic location metadata (country code, city).

---

## Example Record

```json
{
  "id": "sess-9999-4372-a567-0e02b2c3d003",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "refresh_token_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "device_type": "android",
  "user_agent": "PadhakuApp/2.4.0 (Android 14; Pixel 8)",
  "ip_address": "49.207.210.45",
  "is_revoked": 0,
  "expires_at": "2026-08-23T15:30:00Z",
  "created_at": "2026-07-23T15:30:00Z",
  "last_active_at": "2026-07-23T15:30:00Z"
}
```
