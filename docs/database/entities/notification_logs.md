# Entity Specification: `notification_logs`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Notifications-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `notification_logs` entity tracks multi-channel push, email, or SMS dispatch attempts and delivery status with external gateways (e.g. Firebase Cloud Messaging, Resend, Twilio).

---

## Purpose

To track multi-channel notification dispatch states, delivery failures, and gateway response codes.

---

## Business Responsibilities

- Store delivery channel, dispatch status, gateway provider, provider response ID, and error traceback.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v7 (36 chars) | Unique dispatch log ID |
| `notification_id` | `TEXT` | Yes | `NULL` | FK to `notifications.id` | Source in-app notification |
| `user_id` | `TEXT` | No | None | Valid FK to `users.id` | Recipient reference |
| `channel` | `TEXT` | No | `'push'` | Enum: `'push'`, `'email'`, `'sms'` | Delivery channel |
| `provider` | `TEXT` | No | `'fcm'` | Enum: `'fcm'`, `'resend'`, `'twilio'` | Gateway provider name |
| `status` | `TEXT` | No | `'pending'` | Enum: `'pending'`, `'sent'`, `'delivered'`, `'failed'` | Dispatch status |
| `gateway_response_id`| `TEXT` | Yes | `NULL` | Provider transaction ID | External message ID |
| `error_details` | `TEXT` | Yes | `NULL` | Error string | Gateway error payload |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Dispatch timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v7)

### Foreign Keys
- `fk_notif_logs_notif`: `notification_id` -> `notifications(id)` (`ON DELETE CASCADE`)

### Indexes
- `idx_notif_logs_status`: `(status, created_at)`

---

## Example Record

```json
{
  "id": "018f4a2b-7c10-7000-8000-000000000081",
  "notification_id": "018f4a2b-7c10-7000-8000-000000000080",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "channel": "push",
  "provider": "fcm",
  "status": "delivered",
  "gateway_response_id": "projects/padhaku/messages/0:1721745045123",
  "error_details": null,
  "created_at": "2026-07-23T14:30:46Z"
}
```
