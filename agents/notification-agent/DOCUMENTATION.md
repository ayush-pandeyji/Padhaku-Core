# Notification Agent Operational Documentation

This document describes the operational instructions, logging format, metrics collection, error recovery, and future roadmap improvements for the **Notification Dispatch Agent**.

---

## 1. Error Handling & Troubleshooting
The agent maps downstream provider failures to standardized system exception codes.

| Error Code | Trigger Condition | Recommended Resolution |
| :--- | :--- | :--- |
| `ERR_FCM_INVALID_TOKEN` | User mobile token has expired or is unregistered. | Remove the token from the user profile database. |
| `ERR_SMS_DELIVERY_FAIL` | SMS provider rejects dispatch (e.g. carrier block). | Fall back to Push notifications; log failure details. |
| `ERR_SES_BOUNCE` | Email bounces from target address. | Mark user email status as unverified. |
| `ERR_TEMPLATE_MISSING_VAR`| Merge parameters do not match template placeholders. | Apply default parameter map; raise system alert flag. |

---

## 2. Retry Strategy
- **Critical & Transactional (OTPs)**: No retries to prevent delayed logins. If it fails, report immediately.
- **Academic Alerts**: Exponential backoff:
  - Base delay = `5s`, factor = `2`, max retries = `3`.
- **Dead Letter Queue (DLQ)**: Failing notifications are dumped to `dlq.notification.failed`. A monitoring service flags records where `retry_count >= 3` and notifies team operators.

---

## 3. Logging Strategy
Standard output prints structured trace logs with correlation IDs.

### Structured Log Layout
```json
{
  "timestamp": "2026-07-10T14:15:00.123Z",
  "level": "INFO",
  "correlation_id": "req-98f98a21-98cc",
  "agent": "notification-agent",
  "recipient_id": "u25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "message": "Successfully sent mobile push update via FCM",
  "meta": {
    "channels_attempted": ["PUSH"],
    "latency_ms": 145,
    "provider_id": "fcm_msg_12891"
  }
}
```

---

## 4. Metrics & KPIs
Performance tracking maps:
- **Delivery Success Rate**: Target $\ge 99\%$ for transactional, $\ge 95\%$ for academic channels.
- **Queue Latency**: Delay between queue arrival and outbox transmission (target $< 1$ sec for transactional).
- **Bounce Rate**: Email/SMS bounce levels (target $< 1\%$).
- **Click-Through Rate (CTR)**: Engagement on deep links.

---

## 5. Future Improvements
- **Smart Delivery Optimization**: Auto-detecting when a student is most active and scheduling delivery within that window.
- **In-App Card Syncer**: Automatically mirroring push history into a notification feed UI component inside student profiles.
- **Localization Translation Hooks**: Dynamic multi-language templates driven by user country coordinates.
