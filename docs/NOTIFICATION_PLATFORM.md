# Enterprise Notification & Communication Platform

This document describes the routing mechanics, spam shields, and template systems of the **Enterprise Notification Platform**.

---

## 1. Dispatch Sequence

```mermaid
sequenceDiagram
    participant App as Platform Trigger
    participant NE as NotificationEngine
    participant PM as TemplateManager
    participant CP as CommunicationPublisher
    
    App->>NE: triggerMorningStudyReminder(userId, topic)
    NE->>NE: Verify spam duplicate shield (5 min check)
    NE->>NE: Check daily fatigue quota (max 3/day)
    NE->>PM: compile(slug, variables)
    PM-->>NE: compiled subject & body
    NE->>CP: publish(channel, body)
    CP-->>NE: delivery telemetry log
    NE-->>App: result log
```

---

## 2. Shielding and Quotas

To prevent notification fatigue and spam, the `NotificationEngine` enforces the following boundaries:
- **Daily Fatigue Limit**: Users cannot receive more than **3 alerts per day** (configurable in preferences).
- **Spam Protection Shield**: If an identical notification payload is triggered for the same user within **5 minutes**, it is automatically dropped by the cache filters.
- **Preferences Gate**: Verifies active subscriber toggles per channel (`email`, `whatsapp`, `telegram`, `in_app`) and category before triggering connection endpoints.

---

## 3. Template Register

The registry manages standard placeholders (e.g. `{{studentName}}`, `{{topicName}}`) compiled dynamically on runtime calls. Supported templates are:
- `morning_study_reminder` (Email Target)
- `evening_revision_reminder` (Telegram Target)
- `daily_current_affairs` (Email Target)
- `exam_countdown` (WhatsApp Target)
- `low_performance_alert` (In-App Target)
- `high_achievement_badge` (In-App Target)
