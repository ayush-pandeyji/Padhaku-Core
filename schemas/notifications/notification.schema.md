# Notification Schema Specification

This schema defines the structure, channels, priority queues, deep links, and delivery tracking parameters for all alert notifications in the Padhaku Ecosystem.

---

## 1. Overview
The Notification schema models outbound communications. It ensures that system alerts contain required recipient data and routing targets before being processed by notification workers.

## 2. Purpose
To standardize alert structures across GCM/FCM, WhatsApp, Telegram, Email, and SMS dispatchers, enabling deep linking and action tracking.

## 3. Scope
Used by microservices and student applications to send and display notifications.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `recipient_id` | String | UUIDv4 format | **Yes** | User Profile ID of the target recipient. |
| `title` | String | 5 to 80 characters | **Yes** | Alert headline displayed on client lockscreens. |
| `message` | String | 10 to 500 characters | **Yes** | Main body text of the alert notification. |
| `priority` | String | Enum: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` | **Yes** | Governs dispatch queue priority. |
| `channels` | Array | Enums: `PUSH`, `EMAIL`, `TELEGRAM`, `WHATSAPP` | **Yes** | List of endpoints this alert should be sent to. |
| `deep_link` | String | URL or Custom Scheme | **Yes** | Redirect target route (e.g. `padhaku://quizzes/q1`). |
| `expiry_at` | DateTime | ISO 8601 UTC | No | Time limit after which the alert is discarded. |
| `category` | String | Enum (see below) | **Yes** | Mapped category for filtering on client apps. |
| `action_buttons` | Array | Action items (see below) | No | Interactive buttons displayed inside the alert. |
| `delivery_status`| String | Enum: `QUEUED`, `SENT`, `DELIVERED`, `FAILED` | **Yes** | Execution state of the notification. |
| `is_read` | Boolean | Default: `false` | **Yes** | Flag to track user reading state. |

### `category` Enum Values
*   `SYSTEM_MAINTENANCE`
*   `ASSIGNMENT_ALERT`
*   `QUIZ_UPDATE`
*   `GAMIFICATION_STREAK`
*   `SOCIAL_REPLY`

### `action_buttons` Array Item
*   `label` (String, **Req**): Display text of the button (e.g., "Start Quiz").
*   `deep_link` (String, **Req**): Redirection URL triggered when clicked.
*   `is_primary` (Boolean, **Req**): Highlights the button on UI views.

---

## 5. Validation Rules
1.  **Critical Expiry Check**: If `priority` is set to `CRITICAL`, `expiry_at` must be defined and set to less than 24 hours in the future to prevent expired emergency alerts.
2.  **Valid Channels**: The `channels` array must contain at least 1 destination type.
3.  **Read Status Constancy**: If `delivery_status` is `FAILED` or `QUEUED`, `is_read` must strictly remain `false`.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md).
*   `recipient_id` references [user.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/users/user.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "e95d9c24-5e8a-4d76-88ab-fcf2d1396a55",
    "platform": "padhaku-portal",
    "created_by": "s25e4c23-5e8a-4d76-88ab-fcf2d1396a22",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": null,
    "version": 1,
    "language": "en",
    "status": "APPROVED",
    "visibility": "PRIVATE",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9817"
  },
  "recipient_id": "u25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "title": "New Assignment: LR(1) Parser Tables",
  "message": "LR(1) Parser table construction assignment is published. Submit before the due date (July 20).",
  "priority": "HIGH",
  "channels": [
    "PUSH",
    "TELEGRAM"
  ],
  "deep_link": "padhaku://assignments/a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
  "expiry_at": "2026-07-20T23:59:59.000Z",
  "category": "ASSIGNMENT_ALERT",
  "action_buttons": [
    {
      "label": "View Details",
      "deep_link": "padhaku://assignments/a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
      "is_primary": true
    }
  ],
  "delivery_status": "DELIVERED",
  "is_read": false
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Deep Link Formats**: Deep links are structured with custom protocols (`padhaku://`) to allow operating systems (iOS and Android) to open mobile applications directly.
*   **Failed Deliveries**: Retries are handled by message brokers (e.g. RabbitMQ) using values in the `delivery_status` field.

### Common Mistakes
*   *Formatting Payload copies*: Duplicating specific client templates inside the database. Templates should be managed at the dispatch service level, preserving standard payloads.
*   *Missing Expiries*: Omitting expiries on flash notifications, resulting in old alerts displaying on user log-ins.

---

## 9. Future Enhancements
*   **Dynamic Localization Mappings**: Supporting localized titles and messages mapped by locale keys (`title_loc_key`, `message_loc_args`).
*   **Batch-Alert Consolidation**: Background schedulers that combine multiple social alerts into a single digest to prevent notification spam.
