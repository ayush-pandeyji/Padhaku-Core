# Notification Dispatch Agent

The **Notification Agent** manages transactional messages, alerts, and automated notifications.

---

## 1. Responsibilities
- Dispatch notifications across multiple channels (Email, SMS, Push, Telegram).
- Load communication templates from `templates/`.
- Prioritize queues (OTP messages bypass scheduling delays).
- Log delivery metrics.

---

## 2. Data Contract
- **Inputs**: Recipient info, Event key, Target channel, Variable data.
- **Outputs**: Status reports (delivered, failed, pending).
