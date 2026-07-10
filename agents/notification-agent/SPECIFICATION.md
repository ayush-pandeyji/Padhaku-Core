# Notification Agent Technical Specification

This document provides the formal technical specification for the **Notification Dispatch Agent** in Padhaku-Core, focusing on routing and payload schemas.

---

## 1. Inputs
Requests are processed from event brokers or internal API endpoints.

### Ingestion Request Schema
Conforms to `schemas/notifications/notification.schema.md`.
```json
{
  "recipient_id": "uuid-v4",
  "title": "String (5-80 chars)",
  "message": "String (10-500 chars)",
  "priority": "LOW | MEDIUM | HIGH | CRITICAL",
  "channels": ["PUSH", "EMAIL", "TELEGRAM", "WHATSAPP"],
  "deep_link": "padhaku://...",
  "template_id": "tpl_quiz_ready",
  "variables": {
    "student_name": "Ayush",
    "quiz_title": "Calculus 101"
  }
}
```

---

## 2. Outputs
For every request, the agent writes a delivery audit record.

### Audit Log Schema
```json
{
  "notification_id": "uuid-v4",
  "recipient_id": "uuid-v4",
  "dispatched_at": "ISO-8601-Timestamp",
  "delivery_channel_status": {
    "PUSH": { "status": "DELIVERED", "provider_id": "fcm_msg_12891" },
    "TELEGRAM": { "status": "SENT", "provider_id": "tg_chat_2298" }
  }
}
```

---

## 3. Deep-Link Routing Templates
The agent maps deep links to custom protocols (`padhaku://`) to allow iOS and Android operating systems to navigate students directly to specific views.

### Standard Routing Matrix

| Target Screen | Deep-Link Pattern | Required Parameters | Mobile View Navigation Target |
| :--- | :--- | :--- | :--- |
| **Quiz Execution** | `padhaku://quizzes/{quiz_id}` | `quiz_id` (UUIDv4) | `QuizPlayActivity` / `/quizzes/[id]` |
| **Study Material** | `padhaku://materials/{material_id}`| `material_id` (UUIDv4)| `DocViewerFragment` / `/materials/[id]` |
| **Leaderboard** | `padhaku://leaderboard/{scope}` | `scope` (`weekly`, `monthly`) | `LeaderboardScreen` / `/leaderboard/[scope]` |
| **Streak Tracker** | `padhaku://profile/streak` | (None) | `ProfileStreakActivity` / `/profile/streak` |
| **Web Fallback** | `https://padhakuportal.com/deeplink?route={url}` | `url` (Encoded string) | External Web Browser redirection |

### In-App Action Redirections
Action buttons display deep links for primary operations:
```json
"action_buttons": [
  {
    "label": "Start Quiz",
    "deep_link": "padhaku://quizzes/q-98fa-1234",
    "is_primary": true
  }
]
```

---

## 4. Dependencies
- **FCM Connector**: Google Firebase Admin SDK (Node/Python).
- **Email Service**: AWS SES SDK.
- **SMS Gateway**: Twilio REST API.
- **Telegram integration**: Telegram Bot SDK.

---

## 5. Configuration
Key configurations managed via environment variables:

| Environment Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `MAX_SMS_PER_DAY` | Integer | `5000` | Global daily cost safety cap. |
| `FCM_TTL_SECONDS` | Integer | `86400` | Firebase time-to-live parameter. |
| `SMTP_FROM_ADDRESS` | String | `alerts@padhakuportal.com` | Verified sending domain. |

---

## 6. Communication Rules
- **Event Queue**: Subscribes to RabbitMQ queues:
  - `queue.notification.transactional` (for OTP, critical).
  - `queue.notification.academic` (for study summaries, regular alerts).
- **Routing Rules**: Critical messages bypass consumer queue limits via RabbitMQ priority flags (Priority 10).

---

## 7. Security
- **PII Protection**: Notification bodies must not contain plain passwords, account balance tokens, or unmasked user emails.
- **Key Rotation**: Provider credential tokens are rotated automatically every 90 days.
- **Signature Audits**: Inbound callback endpoints verifying delivery reports authenticate using verified HMAC signatures.
