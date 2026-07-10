# Monitoring Strategy

![Status](https://img.shields.io/badge/status-stable-brightgreen)
![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-orange)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

## Overview

This document defines the monitoring strategy for Padhaku-Core. Monitoring covers the entire platform — edge Workers, AI agent pipelines, database operations, and external AI service integrations. The goal is to achieve complete visibility into system health, detect anomalies before they affect users, and reduce mean-time-to-detection (MTTD) for production incidents.

Padhaku-Core's monitoring stack is built primarily on Cloudflare-native tooling (Analytics Engine, Workers Analytics Dashboard, Health Checks), supplemented by external services for AI model availability and long-term trending.

---

## Key Metrics to Monitor

### 1. Request Metrics

| Metric                    | Description                                        | Normal Range     |
|---------------------------|----------------------------------------------------|------------------|
| `requests_total`          | Total HTTP requests received (all Workers)         | Varies by time   |
| `request_rate`            | Requests per second across the platform            | 10–500 rps       |
| `error_rate`              | Percentage of 5xx responses over rolling 5 minutes | < 1%             |
| `p50_latency_ms`          | 50th percentile response time                      | < 200 ms         |
| `p95_latency_ms`          | 95th percentile response time                      | < 800 ms         |
| `p99_latency_ms`          | 99th percentile response time                      | < 2000 ms        |

### 2. AI Generation Metrics

| Metric                        | Description                                          | Normal Range |
|-------------------------------|------------------------------------------------------|--------------|
| `ai_generation_success_rate`  | Percentage of successful AI completions              | > 95%        |
| `ai_generation_rate`          | AI generations per minute                            | Varies       |
| `ai_generation_duration_p95`  | 95th percentile AI generation time                   | < 8 seconds  |
| `ai_token_usage_total`        | Total tokens consumed across all models              | Monitored    |
| `ai_retry_rate`               | Percentage of AI calls requiring at least one retry  | < 5%         |
| `ai_fallback_rate`            | Rate at which primary model falls back to secondary  | < 2%         |

### 3. Pipeline Metrics

| Metric                      | Description                                          | Normal Range |
|-----------------------------|------------------------------------------------------|--------------|
| `queue_depth`               | Messages pending in Cloudflare Queue                 | < 500        |
| `queue_processing_rate`     | Messages processed per minute                        | > 50/min     |
| `pipeline_stage_duration`   | Time spent per pipeline stage (generate/validate/etc)| < 30 seconds |
| `content_published_rate`    | Pieces of content published per hour                 | Monitored    |
| `validation_reject_rate`    | Percentage of content rejected at validation stage   | < 20%        |
| `dedup_hit_rate`            | Percentage of content flagged as duplicate           | < 10%        |

### 4. Infrastructure Metrics

| Metric                    | Description                                        | Normal Range  |
|---------------------------|----------------------------------------------------|---------------|
| `d1_query_duration_p95`   | 95th percentile D1 query duration                  | < 100 ms      |
| `d1_error_rate`           | D1 query error percentage                          | < 0.1%        |
| `kv_cache_hit_ratio`      | KV namespace cache hit ratio                       | > 80%         |
| `r2_operation_duration`   | P95 R2 read/write duration                         | < 500 ms      |
| `worker_cpu_time_p95`     | 95th percentile CPU time per Worker invocation     | < 50 ms       |

---

## Cloudflare Analytics Engine

The [Cloudflare Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/) serves as Padhaku-Core's primary custom metrics backend. It is a time-series database accessible from within Workers via the `env.ANALYTICS` binding.

### Binding Configuration

```toml
# wrangler.toml
[[analytics_engine_datasets]]
binding = "ANALYTICS"
dataset = "padhaku_metrics"
```

### Data Point Schema

All metrics written to Analytics Engine follow a consistent schema:

| Field         | Type    | Description                                      |
|---------------|---------|--------------------------------------------------|
| `blobs[1]`    | string  | Metric name (e.g., `request_total`)              |
| `blobs[2]`    | string  | Worker name                                      |
| `blobs[3]`    | string  | Environment (`production`, `staging`)            |
| `blobs[4]`    | string  | Status or category label                         |
| `doubles[1]`  | float   | Primary metric value                             |
| `doubles[2]`  | float   | Secondary value (e.g., duration)                 |
| `indexes[1]`  | string  | High-cardinality index (e.g., `content_type`)    |

### Querying Analytics Engine

Metrics are queried via the [Analytics Engine SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/):

```sql
-- Example: Request error rate over last 1 hour
SELECT
  toStartOfInterval(timestamp, INTERVAL '5' MINUTE) AS bucket,
  blob1 AS metric,
  SUM(IF(blob4 = 'error', double1, 0)) / SUM(double1) * 100 AS error_rate_pct
FROM padhaku_metrics
WHERE timestamp > NOW() - INTERVAL '1' HOUR
  AND blob1 = 'requests_total'
GROUP BY bucket, metric
ORDER BY bucket ASC
```

---

## Cloudflare Workers Analytics Dashboard

The built-in [Workers Analytics Dashboard](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) provides zero-configuration observability for:

- **Requests**: Total invocations, success vs. error breakdown
- **CPU Time**: Distribution across invocations
- **Errors**: Error counts by type (exception vs. response code)
- **Subrequests**: Downstream fetch() calls, latency, and error rates

### Dashboard Access

Navigate to: **Cloudflare Dashboard → Workers & Pages → [Worker Name] → Metrics**

All Workers in the Padhaku-Core account are visible from this dashboard. Use the Worker name filter and time range selector for targeted investigation.

---

## Uptime Monitoring (Status Page)

Padhaku-Core maintains a public-facing status page powered by an uptime monitoring service. The status page communicates platform health to end users and operators.

### Status Page Components

| Component                    | Check Interval | Check Method         |
|------------------------------|----------------|----------------------|
| API Gateway (Edge Worker)    | 60 seconds     | HTTP GET /health     |
| Content Generation Pipeline  | 2 minutes      | HTTP GET /health/ready |
| Review Queue Processing      | 5 minutes      | HTTP GET /health/detailed (admin) |
| Gemini API (External)        | 5 minutes      | HTTP GET (Google AI health endpoint) |

### Incident Thresholds for Status Page Updates

| Condition                          | Status Page Update      |
|------------------------------------|-------------------------|
| Single check failure               | No update (noise filter)|
| 2 consecutive check failures       | Investigating           |
| 5 consecutive check failures       | Incident declared        |
| Error rate > 10% for >5 minutes    | Partial Outage           |
| Full service unavailability        | Major Outage             |

---

## AI Model Availability Monitoring

The 19+ AI agents in Padhaku-Core depend on the Gemini API. Monitoring external AI model availability is essential for early detection of upstream degradation.

### Health Check Approach

A dedicated `ai-health-probe` Worker runs on a cron schedule every 5 minutes. It performs a minimal inference request against each configured Gemini model variant and records availability and latency.

```
Schedule:  */5 * * * *
Worker:    padhaku-ai-health-probe
Action:    POST /api/v1/content/ping → Gemini API minimal inference
Metric:    ai_model_available (boolean), ai_model_latency_ms
Alert if:  3 consecutive failures OR latency_p95 > 15 seconds
```

### Gemini Model Variants Monitored

| Model                  | Usage                          | Fallback              |
|------------------------|--------------------------------|-----------------------|
| `gemini-1.5-flash`     | Primary generation model       | `gemini-1.5-pro`      |
| `gemini-1.5-pro`       | Complex reasoning, fallback    | Degrade gracefully    |
| `gemini-1.0-pro`       | Legacy compatibility           | Monitored             |

---

## Alert Thresholds

All alert rules are version-controlled in `infra/alert-rules.yaml`. The following thresholds define current production alert policy.

### Tier 1 — Warning (Notify On-Call, No Page)

| Condition                              | Threshold             | Channel        |
|----------------------------------------|-----------------------|----------------|
| Error rate elevated                    | > 5% for 5 minutes    | Slack #alerts  |
| AI generation success rate degraded    | < 97% for 10 minutes  | Slack #alerts  |
| Queue depth elevated                   | > 300 messages        | Slack #alerts  |
| p95 latency elevated                   | > 1 second for 5 min  | Slack #alerts  |
| D1 query slow                          | p95 > 150 ms          | Slack #alerts  |

### Tier 2 — Critical (Page On-Call Immediately)

| Condition                              | Threshold             | Channel              |
|----------------------------------------|-----------------------|----------------------|
| Error rate critical                    | > 10% for 5 minutes   | PagerDuty + Slack    |
| AI generation success rate critical    | < 90% for 5 minutes   | PagerDuty + Slack    |
| Queue depth critical                   | > 1000 messages       | PagerDuty + Slack    |
| D1 unavailable                         | Any connection failure| PagerDuty + Slack    |
| p99 latency critical                   | > 5 seconds           | PagerDuty + Slack    |
| Worker error rate critical             | > 20% errors          | PagerDuty + Slack    |

### Tier 3 — CRITICAL System Alert (All Stakeholders)

| Condition                              | Threshold             | Channel                         |
|----------------------------------------|-----------------------|---------------------------------|
| Full platform unavailability           | 5xx on all endpoints  | PagerDuty + Slack + Email + SMS |
| Data pipeline halted                   | 0 publishes for 1 hr  | PagerDuty + Slack + Email       |
| Security event detected                | WAF block spike       | Security Slack + PagerDuty      |

---

## On-Call Rotation Policy

### Rotation Structure

| Role                    | Rotation Cycle | Responsibilities                                    |
|-------------------------|----------------|-----------------------------------------------------|
| Primary On-Call         | Weekly         | Acknowledge all P1/P2 alerts within 5 minutes       |
| Secondary On-Call       | Weekly         | Escalation path if Primary unreachable after 10 min |
| Platform Lead (Escalation) | Monthly     | Major incidents, customer communications            |

### On-Call Expectations

- **Response SLA**: 5 minutes for P1 (CRITICAL), 15 minutes for P2 (WARNING)
- **Handoff**: Every Monday at 09:00 IST via documented handoff note in `#on-call-handoff`
- **Escalation**: If an incident is not resolved within 30 minutes, escalate to Platform Lead
- **Post-incident**: Every P1 incident requires a postmortem document within 48 hours

### Runbook References

All alert rules reference a runbook. Runbooks are maintained in `docs/runbooks/`:

| Alert                         | Runbook                                    |
|-------------------------------|--------------------------------------------|
| High error rate               | `docs/runbooks/high-error-rate.md`         |
| AI model unavailable          | `docs/runbooks/ai-model-unavailable.md`    |
| Queue depth critical          | `docs/runbooks/queue-depth-critical.md`    |
| D1 connection failure         | `docs/runbooks/d1-connection-failure.md`   |
| High latency                  | `docs/runbooks/high-latency.md`            |
| Pipeline halted               | `docs/runbooks/pipeline-halted.md`         |

> [!TIP]
> Every runbook must follow the standard format: Summary → Symptoms → Investigation Steps → Resolution → Prevention. Runbooks are reviewed quarterly for accuracy.

---

## Related Documents

- [Logging Architecture](./logging.md)
- [Health Checks](./health-checks.md)
- [Metrics Framework](./metrics.md)
- [Distributed Tracing](./tracing.md)
- [Error Reporting](./error-reporting.md)

---

## References

- [Cloudflare Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/)
- [Cloudflare Workers Metrics and Analytics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)
- [Cloudflare Health Checks](https://developers.cloudflare.com/health-checks/)
- [PagerDuty Integration Guide](https://www.pagerduty.com/docs/guides/cloudflare-integration-guide/)
