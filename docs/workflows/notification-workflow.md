# Notification Dispatch and Routing Workflow

This document describes the operational architecture, message routing workflows, payload schemas, templates, and error-recovery policies for the **Notification Dispatch Engine** in Padhaku-Core.

---

## 1. Overview
The Notification Dispatch Engine is a centralized service in Padhaku-Core responsible for delivering alerts, transactional messages, and academic updates to students, teachers, admins, and AI agents. It operates asynchronously by consuming events from message queues and routing them dynamically to delivery channels including Mobile Push (Firebase Cloud Messaging), Email (AWS SES), WhatsApp (Twilio), and Telegram (Telegram Bot API).

---

## 2. Purpose
The purpose of the Notification Workflow is to:
- **Guarantee Reliable Delivery**: Ensure critical notifications (like OTPs or system alerts) bypass standard academic alerts and are dispatched immediately.
- **Standardize Communication**: Define schemas and templates for notification requests and dispatch audits.
- **Minimize Cost and Fatigue**: Implement rate-limiting, batching, and channel preference checks to protect users from alert fatigue and control outbound api costs.

---

## 3. Scope
This workflow covers:
- Inbound event ingestion from RabbitMQ exchange endpoints.
- Message prioritization, template compilation, and user channel selection.
- Downstream delivery execution and webhook audit logs.
- System error recovery (Dead Letter Queuing) and retry backoffs.

---

## 4. Workflow Diagram
The following Mermaid diagram illustrates the notification routing and compilation lifecycle:

```mermaid
sequenceDiagram
    autonumber
    participant EB as Event Broker (RabbitMQ)
    participant NE as Notification Engine
    participant DB as User Preference DB
    participant TC as Template Compiler
    participant P as Dispatch Providers (FCM/SES/Twilio/TG)
    participant AL as Audit Logger

    EB->>NE: Ingest Notification Event
    NE->>DB: Fetch User Preferences & Addresses
    DB-->>NE: Channels (PUSH, EMAIL), Language, Status
    NE->>NE: Analyze Priority & Rate Limits
    alt Exceeds Rate Limits / Bounced Address
        NE->>AL: Log Discard Status & Terminate
    else Within Thresholds
        NE->>TC: Compile Template (Template ID + Variables)
        TC-->>NE: Output Formatted Payloads (HTML/JSON/Text)
        NE->>P: Send Async Request to Providers
        P-->>NE: Provider ID & Status Code (Delivered/Sent)
        NE->>AL: Write Delivery Audit Log
    end
```

---

## 5. Examples and Technical Schemas

### 5.1 Ingestion Request Schema
Notifications enter the system via the `queue.notification.*` queues using the JSON payload below:

```json
{
  "recipient_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "title": "Calculus Quiz Ready",
  "message": "Hi Ayush, your Calculus quiz on Limits & Continuity is now available. Solve now to maintain your streak!",
  "priority": "HIGH",
  "channels": ["PUSH", "TELEGRAM"],
  "deep_link": "padhaku://quizzes/q-calc-102",
  "template_id": "tpl_quiz_ready",
  "variables": {
    "student_name": "Ayush",
    "quiz_title": "Limits & Continuity",
    "streak_count": "5"
  }
}
```

### 5.2 Delivery Audit Log Schema
After dispatching, the agent creates a database record summarizing the transmission results:

```json
{
  "notification_id": "e4e3b123-cd8e-49b8-b4b3-fcf2d1396a88",
  "recipient_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "dispatched_at": "2026-07-10T14:20:00.123Z",
  "delivery_channel_status": {
    "PUSH": {
      "status": "DELIVERED",
      "provider_id": "fcm_msg_88192a83",
      "latency_ms": 112
    },
    "TELEGRAM": {
      "status": "SENT",
      "provider_id": "tg_chat_88291",
      "latency_ms": 204
    }
  }
}
```

### 5.3 Concrete Channel Notification Templates

#### A. Mobile Push Alert
- **Template ID**: `tpl_quiz_ready`
- **Output JSON Payload (FCM)**:
```json
{
  "to": "device_token_xyz_123",
  "priority": "high",
  "notification": {
    "title": "🔥 Streak Alert: Quiz Ready!",
    "body": "Hi Ayush, your Limits & Continuity quiz is ready. Complete it to extend your 5-day streak!"
  },
  "data": {
    "deep_link": "padhaku://quizzes/q-calc-102",
    "action_label": "Start Quiz"
  }
}
```

#### B. Email Notification
- **Template ID**: `tpl_weekly_report`
- **Output HTML (AWS SES)**:
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; color: #333; }
    .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; border: 1px solid #ddd; border-radius: 4px; }
    .button { display: inline-block; padding: 10px 20px; background: #10B981; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Your Weekly Padhaku Report</h1>
  </div>
  <div class="content">
    <p>Hi Ayush,</p>
    <p>You completed <strong>12 quizzes</strong> this week and maintained a <strong>5-day streak</strong>! Here is your performance breakdown:</p>
    <ul>
      <li>Calculus: 88% Accuracy</li>
      <li>Mechanics: 74% Accuracy</li>
    </ul>
    <p><a href="https://padhakuportal.com/dashboard" class="button">View Detailed Analytics</a></p>
  </div>
</body>
</html>
```

#### C. Telegram Alert
- **Template ID**: `tpl_admin_alert`
- **Output Text (Telegram Bot)**:
```text
🚨 *SYSTEM CRITICAL CRASH ALERT* 🚨
*Service:* content-validator-agent
*Time:* 2026-07-10T14:22:15Z
*Error:* Database connector connection pool exhausted.
*Action:* View log trace [req-8f92a1-cc](https://admin.padhakuportal.com/logs/req-8f92a1-cc).
```

#### D. WhatsApp Notification
- **Template ID**: `tpl_parent_weekly_update`
- **Output Text (Twilio WhatsApp Business API)**:
```text
Hello Parent,

Here is the weekly update on your child's progress in Padhaku Juniors:
Student Name: Ayush
Quizzes Completed: 8
Average Score: 92%
Streak: 5 Days

View details on Padhaku App: https://padhakuportal.com/deeplink?route=profile
```

---

## 6. Best Practices
- **Rate-Limiting (Frequency Caps)**: Cap academic notifications at 3 per day per user to avoid uninstall triggers. Transactional notifications (OTPs) bypass this rule.
- **Priority Separation**: Route transactional notifications through the high-priority `queue.notification.transactional` queue. Academic notifications go through the standard `queue.notification.academic` queue.
- **Zero-PII Payload Policy**: Never place passwords, API keys, or raw bank details inside the notifications database or payloads. Mask email addresses and phone numbers.
- **Fail-Safe Channel Redundancy**: If a high-priority channel fails (e.g., SMS failure), automatically fallback to Push or Email, logging the event.

---

## 7. Future Enhancements
- **Dynamic Scheduling Engine**: Apply local user activity metrics to calculate the optimal hour to dispatch study notifications.
- **Localization Integration**: Hook translation templates directly into notifications using the user's localized country coordinate mapping.
- **In-App Notification Center Sync**: Sync historical pushes into a persistent client-side table to allow students to read dismissed alerts.

---

## 8. Common Mistakes to Avoid
- **Starving OTP Queues**: Putting massive marketing or weekly reports into the same queue as OTPs, delaying user login verification.
- **Sending to Expired Tokens**: Failing to remove invalid Firebase tokens after receiving `ERR_FCM_INVALID_TOKEN` responses, resulting in execution latency.
- **Omitting Correlation IDs**: Dispatching notifications without tracking correlation IDs, rendering trace debugging impossible.
- **Assuming WhatsApp Delivery is Free**: Sending non-essential updates on paid channels (WhatsApp/SMS) instead of free channels (Push/Telegram), leading to budget drain.

---

## 9. References
- [Notification Agent Technical Spec](../../agents/notification-agent/SPECIFICATION.md)
- [Notification Agent Operational Doc](../../agents/notification-agent/DOCUMENTATION.md)
- [System Architecture Schema](../architecture.md)
