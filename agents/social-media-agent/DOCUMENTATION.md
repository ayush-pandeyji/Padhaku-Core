# Social Media Agent Operational Documentation

This document describes the operational guidelines, monitoring, logging, and troubleshooting rules for the **Social Media Curation Agent**.

---

## 1. Error Handling & Troubleshooting
The agent is designed to fail-safe, ensuring unverified or broken posts never reach the public.

| Error Code | Trigger Condition | Recommended Resolution |
| :--- | :--- | :--- |
| `ERR_CHAR_LIMIT_EXCEEDED`| Copy is too long for the selected platform. | Automatically run the shortening prompt; update validator checks. |
| `ERR_GATE_BYPASSED` | Post execution scheduled without valid admin signature. | Freeze the publisher queue; notify Security Incident team immediately. |
| `ERR_API_RATE_LIMIT` | Platform API returns a rate limit block (e.g. HTTP 429).| Trigger exponential backoff; cache the draft for later run. |
| `ERR_TOKEN_EXPIRED` | Platform OAuth credentials have expired. | Alert admin team to re-authenticate with the social media accounts. |

---

## 2. Retry Strategy
- **Platform Posting**: Exponential backoff with jitter is applied to rate-limit failures:
  - Base delay = `10s`, factor = `2`, max retries = `4`.
- **Signature Failure Retries**: No retries. The job is marked `FAILED` immediately and moved to the validation dashboard for analysis.
- **Queue Failures**: Expired posts (past scheduled publication window) are dropped to avoid posting outdated news; alerts are dispatched to the Slack channel.

---

## 3. Logging Strategy
Logs are structures to trace the lifecycle from content generation to posting.

### Structured Log Layout
```json
{
  "timestamp": "2026-07-10T14:10:00.123Z",
  "level": "INFO",
  "correlation_id": "req-88bc-98aa",
  "agent": "social-media-agent",
  "draft_id": "soc_78fa9811_2026",
  "message": "Social media post successfully published to X/Twitter",
  "meta": {
    "platform": "x",
    "post_id": "1811234567890123456",
    "char_count": 245
  }
}
```

---

## 4. Metrics & KPIs
Runtimes track:
- **Approval Gate Pass Rate**: Target $100\%$ validation accuracy.
- **Publishing Latency**: Delay between approval time and actual publication.
- **Engagement Conversion**: Tracks student clicks back to Padhaku Portal.
- **Failed API Dispatch Rate**: Target $\le 0.5\%$.

---

## 5. Future Improvements
- **AI Feedback-Loop Copywriting**: Adjusting tone guidelines automatically based on which posts get the highest student engagement rates.
- **Video Generation Integration**: Connecting drafts directly to video generation agents to auto-render slides into video shorts.
- **Sentiment Tracker**: Running automated audits on post comment sections to flag and report negative student feedback or service errors.
