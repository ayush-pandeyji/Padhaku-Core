# Social Media Agent Technical Specification

This document provides the formal technical specification for the **Social Media Curation Agent** in Padhaku-Core, focusing on validation and approval structures.

---

## 1. Inputs
Ingested study material triggers generation of public drafts.

### Content Input Schema
```json
{
  "content_id": "uuid-v4",
  "source_type": "QUIZ | STUDY_NOTE | DAILY_NEWS",
  "raw_text": "Syllabus topic details or question text",
  "visuals": {
    "background_template": "default-brand-v2.png",
    "overlay_text": "Article 280: Finance Commission"
  }
}
```

---

## 2. Outputs
Drafts are prepared and sent to the human-in-the-loop validation layer.

### Generated Draft Schema
```json
{
  "draft_id": "uuid-v4",
  "generated_at": "ISO-8601-Timestamp",
  "platforms": {
    "x": {
      "content": "Short text copy",
      "image_url": "s3-uri"
    }
  },
  "approval_flow": {
    "status": "DRAFT",
    "reviewer_signature": null,
    "reviewed_at": null,
    "comments": ""
  }
}
```

---

## 3. Detailed Approval Gates
To prevent unauthorized, incorrect, or inappropriate content from publishing, the agent implements a multi-step **Approval Gate State Machine**:

```
      ┌──────────┐
      │  DRAFT   │
      └────┬─────┘
           │ (Automated Structural Rules Check)
           ▼
      ┌──────────┐
      │ VALIDATED│
      └────┬─────┘
           │ (Admin Alert Sent / human review queued)
           ▼
   ┌───────┴───────┐
   ▼               ▼
┌──────────┐   ┌──────────┐
│ APPROVED │   │ REJECTED │
└────┬─────┘   └──────────┘
     │ (Cryptographic Signature Verification)
     ▼
┌──────────┐
│ QUEUED   │
│ FOR POST │
└──────────┘
```

### Steps:
1. **Automated Compliance Filter (State: `DRAFT` $\to$ `VALIDATED`)**:
   - The validator automatically tests the draft against platform boundaries.
   - Text is run through a bad-word list and sentiment checks.
   - If validations fail, status is set to `REJECTED` and comments are added.
2. **Review Queue Placement (State: `VALIDATED` $\to$ `PENDING_REVIEW`)**:
   - The draft is sent to the Admin Review Portal.
   - A webhook alert triggers the Notification Agent to page the content team on Telegram/Slack.
3. **Manual Action Gate (State: `PENDING_REVIEW` $\to$ `APPROVED` or `REJECTED`)**:
   - Authorized admins inspect the copy and the visual card template.
   - Actions:
     - **Approve**: Reviews signature and moves to `APPROVED`.
     - **Reject**: Changes state to `REJECTED` with reason comments (notifying the agent system to regenerate).
4. **Signature Verification Gate (State: `APPROVED` $\to$ `QUEUED`)**:
   - Before hitting external platform APIs, the dispatch worker checks the `reviewer_signature` against a trusted RSA-256 public key.
   - If the signature is invalid or empty, the dispatch job is killed instantly.

---

## 4. Dependencies
- **LLM Writer**: Gemini-1.5-Flash (for draft styling).
- **Notification Agent**: Handles reviewer paging.
- **Third Party APIs**: Buffer/Hootsuite APIs or direct integrations (X API v2, LinkedIn API v2, Instagram Graph API).

---

## 5. Configuration
Key environment configurations:

| Environment Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `ENFORCE_APPROVAL_GATES`| Boolean | `true` | Hard block on unapproved posts. |
| `IMAGE_GENERATOR_URL` | String | (Required) | Microservice endpoint for overlay generation. |
| `POST_COMPLIANCE_LEVEL` | String | `STRICT` | Governs filter intensity. |

---

## 6. Communication Rules
- **Draft Triggers**: Listens on RabbitMQ queue `queue.agent.social.generate`.
- **Approval Updates**: Receives approval events on REST endpoint `/api/v1/social/approve`.
- **Publish Dispatches**: Emits tracking events to `exchange.social.dispatched` once posted.

---

## 7. Security
- **Credential Storage**: Access tokens for platform pages are encrypted at rest with AES-256 and decrypted on execution.
- **Verification Keys**: RSA public keys of authorized reviewers are loaded securely during runtime to inspect approval payloads.
