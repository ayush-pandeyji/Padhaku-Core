# Entity Specification: `users`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `users` entity serves as the root account identity table for the entire Padhaku Education Ecosystem. It stores common authentication credentials, account state, locale settings, and contact information for every human actor (learners, educators, administrators, guardians) across all product verticals.

---

## Purpose

To provide a single, unified, secure account identity across Padhaku Portal, Padhaku Juniors, and future educational products without duplicating user accounts.

---

## Business Responsibilities

- Centralize user authentication credentials (email, phone, security status).
- Enforce unique identity across all ecosystem product surfaces.
- Store global account state (active, suspended, soft-deleted).
- Serve as the parent record for role-specific profile extensions (`students`, `teachers`, `admins`, `parents`).

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique surrogate primary key |
| `email` | `TEXT` | No | None | Lowercase, RFC 5322 email regex, max 255 chars | Primary login email address |
| `phone` | `TEXT` | Yes | `NULL` | E.164 format regex (`^\+[1-9]\d{1,14}$`), max 20 chars | Optional phone for OTP login |
| `full_name` | `TEXT` | No | None | 2 to 100 characters | Legal full name of the user |
| `display_name` | `TEXT` | Yes | `NULL` | 2 to 50 characters | Preferred handle or public display name |
| `avatar_url` | `TEXT` | Yes | `NULL` | Valid URL, max 500 chars | Link to avatar image stored in R2 |
| `locale` | `TEXT` | No | `'en_IN'` | BCP 47 language tag enum | Preferred language and locale |
| `timezone` | `TEXT` | No | `'Asia/Kolkata'` | Valid IANA timezone string | Preferred user timezone |
| `status` | `TEXT` | No | `'active'` | Enum: `'pending'`, `'active'`, `'suspended'`, `'deactivated'` | Account lifecycle state |
| `email_verified_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Email verification completion time |
| `phone_verified_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Phone OTP verification time |
| `last_login_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Timestamp of last successful auth |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Record creation timestamp |
| `updated_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Record last modification timestamp |
| `deleted_at` | `TEXT` | Yes | `NULL` | ISO 8601 UTC timestamp | Soft deletion timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Foreign Keys
- None (Root Entity)

### Unique Constraints
- `uq_users_email`: `(email)` WHERE `deleted_at IS NULL`
- `uq_users_phone`: `(phone)` WHERE `phone IS NOT NULL AND deleted_at IS NULL`

### Indexes
- `idx_users_email`: `(email)` — Fast authentication lookup.
- `idx_users_phone`: `(phone)` — OTP lookup.
- `idx_users_status_created`: `(status, created_at)` — Administrative filtering.

---

## Business Rules

1. **Email Uniqueness**: No two active accounts may share the same email address.
2. **Identity Invariance**: The primary key `id` is generated at worker edge runtime using `crypto.randomUUID()` and never changes.
3. **Soft Delete Policy**: Account deletion sets `deleted_at` timestamp and status to `'deactivated'`. User data is preserved for 30 days before purge.
4. **PII Protection**: Password hashes are stored in separate dedicated auth tables or managed identity providers, never in `users`.

---

## Lifecycle

1. **Creation**: User registers via web/app; row inserted with status `'pending'` or `'active'`.
2. **Update**: User edits profile; `updated_at` is updated.
3. **Review**: Administrative review toggles `status` to `'suspended'` if terms are violated.
4. **Archive / Soft Delete**: User requests account deletion; `deleted_at` is populated.
5. **Restore**: User cancels deletion within 30 days; `deleted_at` set to `NULL`.
6. **Deletion**: Permanently purged after 30-day grace period by scheduled cron worker.

---

## Security Considerations

- Direct API access to `users` table requires valid JWT authorization.
- Public APIs expose only `id`, `display_name`, and `avatar_url`.
- Email and phone are considered sensitive PII and are masked in audit logs.

---

## Future Expansion

- WebAuthn / Passkey credential binding references.
- Biometric auth flag metadata.

---

## Example Record

```json
{
  "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "email": "ayush.pandey@example.com",
  "phone": "+919876543210",
  "full_name": "Ayush Pandey",
  "display_name": "Ayush",
  "avatar_url": "https://assets.padhaku.app/avatars/f47ac10b.webp",
  "locale": "en_IN",
  "timezone": "Asia/Kolkata",
  "status": "active",
  "email_verified_at": "2026-01-15T10:30:00Z",
  "phone_verified_at": "2026-01-15T10:32:00Z",
  "last_login_at": "2026-07-23T14:20:00Z",
  "created_at": "2026-01-15T10:30:00Z",
  "updated_at": "2026-07-23T14:20:00Z",
  "deleted_at": null
}
```
