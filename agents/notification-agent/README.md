# Notification Dispatch Agent

The **Notification Dispatch Agent** is the centralized messaging engine for the Padhaku Ecosystem. It processes transactional, educational, and engagement alert payloads from across the platform, selects and renders corresponding templates, maps routing targets, and dispatches them across multiple communication channels (Email, SMS, Mobile Push, and Telegram).

---

## 1. Purpose
The agent handles all student-facing alerts. It ensures critical updates (e.g. OTP validation, calendar alterations, leaderboard shifts) are delivered immediately, while daily updates and study material updates are grouped to avoid notification fatigue.

---

## 2. Responsibilities
- **Multi-channel Dispatching**: Sending messages over Firebase Cloud Messaging (FCM), AWS Simple Email Service (SES), Twilio (SMS), and Telegram Bot API.
- **Priority Queue Management**: Ensuring high-priority transactional alerts bypass standard queues to prevent delay.
- **Template Rendering**: Merging context data into predefined localized templates stored in `/templates/`.
- **User Preference Enforcement**: Honoring user opt-out configurations and silent periods before dispatching.
- **Status Auditing**: Tracking delivery reports and latency logs for every message.

---

## 3. Scope
- **In-Scope**:
  - Processing transactional notifications (OTPs, password resets).
  - Processing academic notifications (daily current affairs updates, assignment releases).
  - Structuring custom mobile deep-link URLs.
  - Tracking delivery metrics and failure details.
- **Out-of-Scope**:
  - Managing frontend UI components or feed widgets inside student apps.
  - Authoring promotional content campaign copy.
  - Running database-level subscriptions or profile data updates.

---

## 4. Inputs & Outputs

### Inputs
- **Notification Event Payload**: Target recipient ID, priority level, title, body content variables, channels, and deep-link redirect target.

### Outputs
- **Delivery Log Record**: Database transaction logging containing the status (`SENT`, `FAILED`, `DELIVERED`), execution timestamp, and provider ID.

---

## 5. Related Agents & Integrations
- **[current-affairs-agent](file:///a:/GitHub/Padhaku-Core/agents/current-affairs-agent/)**: Triggers daily news alerts.
- **[magazine-agent](file:///a:/GitHub/Padhaku-Core/agents/magazine-agent/)**: Triggers monthly compilation alerts.
- **[publisher-agent](file:///a:/GitHub/Padhaku-Core/agents/publisher-agent/)**: Dispatches alerts when study resources are pushed to production.
- **[scheduler-agent](file:///a:/GitHub/Padhaku-Core/agents/scheduler-agent/)**: Orchestrates execution matrices for routine study alerts.

---

## 6. Non-Responsibilities
- Does not edit target student records.
- Does not manage raw mailing server hardware.
- Does not dictate platform study schedules.

---

## 7. Examples
Below is an example of a validated notification request processed by the agent:

```json
{
  "recipient_id": "u25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "title": "Weekly Quiz Leaderboard Update",
  "message": "Congratulations! You have climbed to 3rd place this week. View the leaderboard.",
  "priority": "HIGH",
  "channels": ["PUSH", "TELEGRAM"],
  "deep_link": "padhaku://leaderboards/weekly-round",
  "category": "GAMIFICATION_STREAK",
  "delivery_status": "QUEUED"
}
```

---

## 8. Acceptance Criteria
- Critical transactional alerts (e.g. OTPs) must be dispatched within 2 seconds of receipt.
- Deep links must follow the registered routing template schema.
- All channel clients must be instantiated asynchronously to prevent thread blocking.
- Missing template variable properties must trigger default fallback parameters rather than crashing.

---

## 9. Definition of Done (DoD)
1. Unit tests for template parsing and deep-link routing pass.
2. Verified that priority queue execution matches configurations.
3. Outbox provider APIs integration tested with mock servers.
4. Documentation updated.
5. Deployed to production.
