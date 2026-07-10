# Error Reporting Strategy — Padhaku-Core Observability

This document details the error handling, classification, and reporting pipeline for Padhaku-Core, ensuring that operational faults are immediately captured and triaged.

---

## Error Classification

Padhaku-Core categorizes runtime errors into distinct tiers to determine alerting triggers and escalation procedures:

| Category | HTTP Code | Examples | Alert Severity | Action Required |
|----------|-----------|----------|----------------|-----------------|
| **Client Error** | `4xx` | Invalid schemas, unauthorized access, rate limit hit. | LOW | None (log for API usage analytics) |
| **Server Error** | `500` | Database connection failures, repository timeouts. | HIGH | Slack Alert / Email Notification |
| **AI Ingest Fault** | `502 / 504` | Gemini model timeout, prompt blocked, validation failure. | HIGH | Retried via agent queue |
| **Platform Critical**| `503` | Cloudflare Worker CPU limit hit, memory limit hit. | CRITICAL | PagerDuty / Emergency developer on-call |

---

## Structured Error Response

When an unhandled error occurs, the global error middleware formats the response to prevent internal stack traces from leaking to the client while preserving debugging context:

```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred. Please try again later.",
    "trace_id": "tr_198234-abcde",
    "timestamp": "2026-07-10T22:03:00Z"
  }
}
```

---

## Centralized Exception Tracking (Sentry)

Sentry is integrated into Hono's global error handler to capture unhandled exceptions:

```typescript
import { Context } from 'hono';
import { Toucan } from 'toucan-js'; // Sentry client for Cloudflare Workers

export const errorHandler = (err: Error, c: Context) => {
  const sentry = new Toucan({
    dsn: c.env.SENTRY_DSN,
    context: c.executionCtx,
    request: c.req.raw,
    allowedHeaders: ['user-agent', 'x-trace-id'],
    tags: { worker: 'padhaku-core-api' }
  });

  // Attach context
  sentry.setTag('traceId', c.get('traceId'));
  sentry.setUser({ id: c.get('user')?.id });
  
  // Capture exception
  sentry.captureException(err);

  // Return formatted JSON
  return c.json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: err.message,
      trace_id: c.get('traceId')
    }
  }, 500);
};
```

---

## Alarm Thresholds & Runbooks

Error rates are tracked in 5-minute aggregation windows:
- **Warning Level**: If the server error rate (5xx responses) exceeds **2%** of total traffic for 5 consecutive minutes. Action: Send alert to Slack operations channel.
- **Critical Level**: If the server error rate exceeds **5%** for 2 consecutive minutes. Action: Trigger PagerDuty for on-call engineer.
- **Runbook**: See the [Incident Response Runbook](file:///a:/GitHub/Padhaku-Core/docs/security.md#4-incident-response-overview) for step-by-step containment instructions.
