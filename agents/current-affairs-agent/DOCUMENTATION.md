# Current Affairs Agent Operational Documentation

This document describes the operational rules, monitoring, logging, and error recovery strategies for the **Current Affairs Curation Agent**.

---

## 1. Error Handling & Troubleshooting
The agent maps and handles common errors during runtimes.

| Error Code | Trigger Condition | Recommended Resolution |
| :--- | :--- | :--- |
| `ERR_FEED_TIMEOUT` | Scraper fails to fetch RSS/HTML source in 5000ms. | Check network status or verify if source site has blocked the IP. |
| `ERR_LLM_VALIDATION` | Gemini output is malformed or invalid JSON. | Automatically trigger regeneration with corrected validation guidelines. |
| `ERR_DUPLICATE_DETECTED` | Ingested story matches > 85% vector similarity with existing database records. | Skip the article and log the event; mark as skipped duplicate. |
| `ERR_QUOTA_EXCEEDED` | LLM rate limit or token usage exceeded. | Throttle pipeline requests; notify admin if persistent after retry limits. |

---

## 2. Retry Strategy
- **Scraper HTTP Calls**: Max retries = `2`, delay = `1s` (fixed backoff).
- **Gemini API Calls**:
  - Uses Exponential Backoff with Jitter:
    $$t_{\text{retry}} = 2^{\text{attempt}} \times \text{delay\_base} + \text{random\_jitter}$$
  - Parameters: `delay_base = 2s`, `max_retries = 3`.
- **Message Acknowledgment**: Failed jobs are pushed to a Dead Letter Queue (`dlq.agent.current-affairs.ingest`) for manual inspection after exhaustion of retry schedules.

---

## 3. Logging Strategy
Logs are written to standard output in JSON format, allowing easy ingestion by aggregators (e.g., Datadog, ELK).

### Structured Log Layout
```json
{
  "timestamp": "2026-07-10T14:02:00.123Z",
  "level": "INFO",
  "correlation_id": "req-98f98a21-98cc",
  "agent": "current-affairs-agent",
  "job_id": "job-871d88a1",
  "message": "Successfully generated MCQ and digest summary",
  "metrics": {
    "latency_ms": 3450,
    "input_tokens": 1250,
    "output_tokens": 420
  }
}
```

---

## 4. Metrics & KPIs
Runtimes are monitored against these critical performance indicators:
- **Curation Success Rate**: Target $\ge 98\%$ of ingested feeds successfully compiled.
- **Latency**: Mean processing time per feed item must be $\le 10$ seconds.
- **MCQ Quality Score**: Periodic blind reviews of questions by educators (target accuracy $\ge 95\%$).
- **API Cost Monitoring**: Tracking monthly token costs to optimize prompts and caching.

---

## 5. Future Improvements
- **Automated Video Snippet Prompts**: Constructing metadata models that feed video generation engines for short reels.
- **Syllabus Graph Deep Integration**: Matching news events to sub-topics in a dynamic syllabus graph database, rather than static strings.
- **Interactive Chat Prompts**: Allow reviewers to directly chat with the agent to edit or regenerate sections of a news item.
