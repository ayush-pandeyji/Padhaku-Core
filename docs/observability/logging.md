# Logging Architecture

![Status](https://img.shields.io/badge/status-stable-brightgreen)
![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-orange)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

## Overview

This document defines the logging architecture for Padhaku-Core — a distributed, edge-native AI platform running on Cloudflare Workers. Effective logging is critical for debugging asynchronous AI agent pipelines, tracing content through multi-stage workflows (generate → validate → dedup → review → publish), and maintaining audit trails across 19+ concurrent AI agents.

All logging in Padhaku-Core follows a **structured, JSON-first** approach with consistent field schemas enforced across every Worker. Logs flow from Workers into Cloudflare's built-in log store, and from there into R2 (long-term archival) or external SIEM systems via Logpush.

---

## Log Levels

Padhaku-Core uses five log levels in ascending order of severity. Every log entry **must** carry exactly one level.

| Level      | Numeric | Usage                                                                 | Retention Action       |
|------------|---------|-----------------------------------------------------------------------|------------------------|
| `DEBUG`    | 10      | Detailed diagnostic information; loop iterations, intermediate values | Dropped in production  |
| `INFO`     | 20      | Normal operational events; request received, stage completed          | Retained 30 days       |
| `WARN`     | 30      | Recoverable anomalies; retry attempt, degraded AI response quality    | Retained 30 days       |
| `ERROR`    | 40      | Failures requiring investigation; DB write failed, AI API error       | Retained 90 days       |
| `CRITICAL` | 50      | System-threatening failures; pipeline halt, data loss risk            | Retained 180 days + PagerDuty |

### Level Guidelines

- **Production workers** must have minimum log level set to `INFO`. `DEBUG` logs are suppressed at runtime via the `LOG_LEVEL` environment variable.
- **DEBUG** may be temporarily enabled per-Worker via Wrangler tail for live debugging without a full deployment.
- **CRITICAL** logs must never be swallowed. All CRITICAL emissions must be accompanied by an incident creation trigger.

---

## Structured Log Format

Every log entry is a single-line JSON object. No multi-line logs. No plain-text logs. All log consumers rely on this schema being strictly honoured.

### Schema

```json
{
  "timestamp": "2025-01-15T10:32:47.123Z",
  "level": "INFO",
  "worker_name": "padhaku-content-agent",
  "request_id": "req_01HN2X4K5J8M3P9Q7R6T0W",
  "user_id": "usr_4f8a12bc",
  "session_id": "sess_9e3d7a01",
  "message": "AI generation completed successfully",
  "context": {
    "agent_id": "agent_gemini_flash_03",
    "content_type": "quiz",
    "subject": "mathematics",
    "grade": "8",
    "duration_ms": 1842,
    "tokens_used": 2341,
    "model": "gemini-1.5-flash"
  },
  "trace_id": "trc_7f3a9d2e1b4c8a6f",
  "span_id": "spn_2c5e8a1d"
}
```

### Field Reference

| Field         | Type     | Required | Description                                                          |
|---------------|----------|----------|----------------------------------------------------------------------|
| `timestamp`   | string   | ✅       | ISO 8601 UTC timestamp with millisecond precision                    |
| `level`       | string   | ✅       | One of: DEBUG, INFO, WARN, ERROR, CRITICAL                           |
| `worker_name` | string   | ✅       | Cloudflare Worker name as defined in `wrangler.toml`                 |
| `request_id`  | string   | ✅       | Globally unique request identifier (see [Request ID Propagation](#request-id-propagation)) |
| `user_id`     | string   | ⚠️ Conditional | Present only when request is authenticated; omit for public endpoints |
| `session_id`  | string   | ❌       | Optional session correlation identifier                              |
| `message`     | string   | ✅       | Human-readable description of the event                              |
| `context`     | object   | ✅       | Domain-specific key-value pairs (see event-type context below)       |
| `trace_id`    | string   | ✅       | Distributed trace identifier (see [Tracing](./tracing.md))          |
| `span_id`     | string   | ✅       | Current span identifier                                              |

### Context Object Conventions

The `context` object contains event-specific data. Keys must be `snake_case`. Values must be primitive types (string, number, boolean) or flat objects. Avoid nesting beyond one level.

Common context keys by event category:

**HTTP Request Context**
```json
{
  "method": "POST",
  "path": "/api/v1/content/generate",
  "status_code": 200,
  "content_length": 4821,
  "user_agent": "PadhakuApp/2.1.0 iOS/17",
  "cf_ray": "7a8b9c0d1e2f3a4b",
  "cf_datacenter": "BOM"
}
```

**AI API Call Context**
```json
{
  "model": "gemini-1.5-flash",
  "operation": "generateContent",
  "prompt_tokens": 512,
  "completion_tokens": 1024,
  "duration_ms": 1842,
  "retry_attempt": 0,
  "finish_reason": "STOP"
}
```

**Database Query Context**
```json
{
  "database": "d1_primary",
  "operation": "SELECT",
  "table": "content_items",
  "rows_affected": 1,
  "duration_ms": 12
}
```

**Agent Pipeline Context**
```json
{
  "pipeline_id": "pipe_abc123",
  "stage": "validate",
  "agent_id": "agent_validator_02",
  "content_id": "cnt_xyz789",
  "previous_stage": "generate",
  "queue_wait_ms": 340
}
```

---

## What to Log

The following events **must** be logged at the specified levels. This list is the minimum required; additional events may be added per-feature as long as they conform to the schema.

### HTTP Request Lifecycle

| Event                     | Level  | Notes                                              |
|---------------------------|--------|----------------------------------------------------|
| Request received          | `INFO` | Log method, path, CF-Ray, datacenter               |
| Request completed         | `INFO` | Log status code, total duration, response size     |
| Request failed (4xx)      | `WARN` | Log status, validation errors, offending parameter |
| Request failed (5xx)      | `ERROR`| Log full error, stack trace in context             |

### AI API Interactions

| Event                     | Level    | Notes                                                |
|---------------------------|----------|------------------------------------------------------|
| AI generation started     | `INFO`   | Log model, prompt category, content type             |
| AI generation completed   | `INFO`   | Log tokens used, duration, finish reason             |
| AI generation failed      | `ERROR`  | Log model error, retry count, fallback status        |
| AI rate limit hit         | `WARN`   | Log model, quota type, backoff duration              |
| AI response quality low   | `WARN`   | Log quality score, rejection reason                  |

### Database Operations

| Event                     | Level  | Notes                                                  |
|---------------------------|--------|--------------------------------------------------------|
| DB query executed         | `DEBUG`| Log operation, table, duration (suppress in prod)      |
| DB query slow (>100ms)    | `WARN` | Log full query context, explain plan if available      |
| DB write failed           | `ERROR`| Log operation, error code, attempted data shape        |
| DB connection failed      | `CRITICAL`| Trigger incident creation                           |

### Agent Actions

| Event                           | Level  | Notes                                              |
|---------------------------------|--------|----------------------------------------------------|
| Agent task started              | `INFO` | Log agent_id, task_type, content_id                |
| Agent task completed            | `INFO` | Log duration, output summary                       |
| Agent task failed               | `ERROR`| Log failure reason, retry eligibility              |
| Pipeline stage transition       | `INFO` | Log from_stage, to_stage, content_id               |
| Content rejected by validator   | `WARN` | Log rejection reason, rejection code               |
| Content duplicate detected      | `WARN` | Log duplicate_id, similarity score                 |
| Content published               | `INFO` | Log content_id, subject, grade, publish timestamp  |

### Security Events

| Event                     | Level    | Notes                                              |
|---------------------------|----------|----------------------------------------------------|
| Authentication failure    | `WARN`   | Log IP, endpoint; never log attempted credentials  |
| Authorization failure     | `WARN`   | Log user_id, resource, required permission         |
| Token validation failed   | `WARN`   | Log failure reason; never log the token itself     |
| Suspicious request        | `WARN`   | Log CF threat score, WAF rule ID                   |

---

## What NOT to Log

The following data categories are **strictly prohibited** from appearing in any log entry. Violations are treated as security incidents.

| Prohibited Data              | Reason                                          | Alternative                          |
|------------------------------|-------------------------------------------------|--------------------------------------|
| Passwords (plain or hashed)  | Credential exposure risk                        | Log authentication result only       |
| API keys and secrets         | Key exposure, rotation burden                   | Log key prefix (first 4 chars) only  |
| JWT tokens (full)            | Token replay attacks                            | Log token hash or `jti` claim only   |
| Full email addresses         | PII — DPDP Act / GDPR compliance               | Log masked form: `a***@example.com`  |
| Full names                   | PII                                             | Log user_id only                     |
| Phone numbers                | PII                                             | Log masked form or user_id only      |
| Payment card data            | PCI-DSS                                         | Never log; use tokenised references  |
| Raw AI prompt content        | May contain user PII                            | Log prompt_category and token count  |
| Device fingerprints          | Privacy risk                                    | Log CF-Ray only                      |
| IP addresses (in app logs)   | PII under some jurisdictions                    | Cloudflare retains this; omit from app logs |

> [!CAUTION]
> Any log entry found to contain prohibited data must be reported to the Security team within 1 hour of discovery. The log pipeline must be capable of redacting or dropping offending log lines via Logpush transform rules.

---

## Cloudflare Workers Logs (Built-in)

Cloudflare Workers provides built-in log capture with the following characteristics:

| Property           | Value                                                        |
|--------------------|--------------------------------------------------------------|
| Retention          | 30 days                                                      |
| Access             | Cloudflare Dashboard → Workers & Pages → Logs               |
| Live tail          | `wrangler tail <worker-name>` (real-time streaming)          |
| Structured support | JSON output is indexed and searchable                        |
| Storage limit      | 1 MB per invocation log                                      |
| Availability       | 99.9% SLA via Cloudflare                                     |

### Accessing Logs

```
# Live log streaming during development
wrangler tail padhaku-content-agent --format pretty

# Live streaming with level filter
wrangler tail padhaku-content-agent --format json | jq 'select(.level == "ERROR")'
```

### Log Retention Policy

| Log Level  | Workers Built-in | R2 Archive | External SIEM |
|------------|-----------------|------------|---------------|
| DEBUG      | Not emitted     | No         | No            |
| INFO       | 30 days         | 90 days    | Optional      |
| WARN       | 30 days         | 180 days   | Yes           |
| ERROR      | 30 days         | 1 year     | Yes           |
| CRITICAL   | 30 days         | 2 years    | Yes           |

---

## Logpush Integration

Logpush exports Cloudflare Worker logs to external destinations for long-term retention, compliance archival, and SIEM integration. Padhaku-Core uses two Logpush destinations.

### Destination 1: R2 Long-Term Archival

Exports all logs with `level >= INFO` to the `padhaku-logs` R2 bucket, partitioned by date and Worker name.

**R2 Path Structure:**
```
padhaku-logs/
  workers/
    {worker_name}/
      {YYYY}/{MM}/{DD}/
        {HH}00-{HH}59_{timestamp}.jsonl.gz
```

**Logpush Configuration (via API):**

```
Dataset:        workers_trace_events
Destination:    R2 (bucket: padhaku-logs)
Filter:         level >= INFO
Fields:         Event, EventTimestampMs, Outcome, Logs, Exceptions, ScriptName
Compression:    gzip
Frequency:      5-minute batches
```

### Destination 2: External SIEM (Datadog / Splunk)

Exports `WARN`, `ERROR`, and `CRITICAL` logs to the configured SIEM endpoint via HTTPS.

**Logpush Configuration:**
```
Dataset:        workers_trace_events
Destination:    HTTPS (endpoint configured per environment)
Filter:         level >= WARN
Format:         JSON
Authentication: Bearer token (stored in Workers Secret)
```

> [!IMPORTANT]
> Logpush transform rules must be applied to redact any PII fields before export. Review the transform configuration in `infra/logpush-transforms.json` before enabling a new Logpush job.

---

## Request ID Propagation

Every request entering the Padhaku-Core platform receives a globally unique `request_id` that is propagated through every Worker, queue message, and agent invocation in the pipeline.

### Generation

If the incoming request carries an `X-Request-ID` header (set by a client or upstream proxy), that value is used directly after validation. Otherwise, a new ID is generated at the edge Worker.

**Format:** `req_` + ULID (26 chars) — e.g., `req_01HN2X4K5J8M3P9Q7R6T0WA1B`

### Propagation Chain

```
Client Request
  → Edge Worker (generates req_id if absent)
    → Sets X-Request-ID header on all downstream fetch() calls
      → Content Agent Worker
        → Queue Message (req_id in message metadata)
          → Validator Agent Worker
            → Reviewer Agent Worker
              → Publisher Worker
```

All queue messages (Cloudflare Queues) must include `request_id` in their message payload metadata — not just the body — so that failed message retries can be correlated with their original request.

### Response Header

The `request_id` is always returned to the client in the response as `X-Request-ID`. This allows clients and support teams to correlate user-facing errors with internal log traces.

---

## Log Aggregation Strategy

Given the distributed nature of 19+ AI agents executing concurrently, log aggregation is essential for cohesive pipeline observability.

### Aggregation Architecture

```
Workers Logs  ──┐
                ├──→  Logpush → R2 Bucket → Athena / CloudFlare Analytics → Dashboards
Queue Logs    ──┤
                └──→  Logpush → SIEM (Datadog/Splunk) → Alerts + Search
Agent Logs    ──┘
```

### Correlation Queries

All log aggregation queries correlate on one or more of:
- `request_id` — Traces a single user request end-to-end
- `trace_id` — Groups a distributed trace (may span multiple request_ids for async work)
- `pipeline_id` — Groups all agent actions for a single content pipeline run
- `content_id` — Groups all events related to a specific piece of content

### Log Sampling

For high-frequency INFO events (>1000/min per Worker), apply log sampling in non-critical paths:

| Event Category     | Production Sample Rate | Staging Sample Rate |
|--------------------|------------------------|---------------------|
| Request received   | 100% (always log)      | 100%                |
| DB query (success) | 10%                    | 100%                |
| Cache hit          | 5%                     | 100%                |
| Agent heartbeat    | 1%                     | 100%                |
| Errors (any level) | 100% (never sample)    | 100%                |

---

## Related Documents

- [Monitoring Strategy](./monitoring.md)
- [Health Checks](./health-checks.md)
- [Metrics Framework](./metrics.md)
- [Distributed Tracing](./tracing.md)
- [Error Reporting](./error-reporting.md)

---

## References

- [Cloudflare Workers Logs Documentation](https://developers.cloudflare.com/workers/observability/logs/)
- [Cloudflare Logpush Documentation](https://developers.cloudflare.com/logs/about/)
- [Cloudflare Wrangler Tail](https://developers.cloudflare.com/workers/wrangler/commands/#tail)
- [ULID Specification](https://github.com/ulid/spec)
