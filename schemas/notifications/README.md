# Notifications Schema Domain

This directory defines the data schemas for alert notifications, deep links, delivery channels, and routing policies in the Padhaku Ecosystem.

---

## 1. Overview
The notifications folder structures communication payloads. It models system-to-user messages (e.g. push alerts, emails, SMS, Telegram bot broadcasts, and WhatsApp notifications).

## 2. Folder Purpose
To maintain unified message structures. Ensuring all alerts satisfy the notification schema prevents broken deep links, manages priority queues, and ensures all client channels render alerts cleanly.

## 3. Design Philosophy
*   **Channel Agnostic**: A single notification payload is parsed by dispatchers into specific formats for FCM (push), Twilio (SMS), SMTP (email), or Telegram APIs.
*   **Deep Link Driven**: Every alert includes deep links to target resources, allowing clients (web/mobile) to route users directly to pages.
*   **Strict Expiries**: Alerts include expiration thresholds to prevent old notifications from displaying on student devices.

## 4. File Descriptions
*   [notification.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notifications/notification.schema.md): Data structure for system alerts, deep links, priority flags, and dispatch logs.

## 5. Examples
For code-level examples of notifications, see [notification.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/notifications/notification.schema.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce interactive in-app notifications (e.g. action buttons like "Accept Challenge"):
1.  Define structures in `notification.schema.md` under `action_buttons`.
2.  Add payload parameters (method, target URL, payload keys).
3.  Deploy. Students can now trigger actions directly from notifications.

## 7. Best Practices
1.  **Deep Link Verification**: Ensure URLs follow the deep link formats matching client routers.
2.  **Short Titles**: Keep headlines under 80 characters to prevent truncation on mobile screens.
3.  **Expiry Settings**: Always include expiration timestamps on time-sensitive alerts (e.g. quiz deadlines).
