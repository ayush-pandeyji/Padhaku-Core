# Health Checks

![Status](https://img.shields.io/badge/status-stable-brightgreen)
![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-orange)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

## Overview

This document defines the health check architecture for Padhaku-Core. Health checks provide fast, authoritative signals about the platform's operational state — both for automated monitoring systems and for human operators during incident investigation.

Padhaku-Core exposes three tiers of health check endpoints, each serving a distinct purpose and audience. All endpoints are implemented as routes within the main API Gateway Worker.

---

## Health Check Endpoint Tiers

### Tier 1: `/health` — Liveness

The liveness endpoint answers a single question: **Is this Worker process running?**

| Property         | Value                                              |
|------------------|----------------------------------------------------|
| Path             | `GET /health`                                      |
| Authentication   | None (public)                                      |
| Response Time    | < 10 ms (no I/O)                                  |
| Use Case         | Load balancer health checks, uptime monitors       |
| Failure Meaning  | Worker is not running or router is broken          |

A `200 OK` response from `/health` indicates only that the Worker process has started and the HTTP router is functional. It makes **no claims** about downstream dependency availability.

**Success Response:**
```json
{
  "status": "ok",
  "version": "1.4.2",
  "timestamp": "2025-01-15T10:32:47.123Z"
}
```

**Failure Scenario:** If this endpoint returns anything other than `200`, the Worker is fundamentally broken and should not receive traffic. Cloudflare's load balancing will route around the unhealthy origin automatically.

---

### Tier 2: `/health/ready` — Readiness

The readiness endpoint answers: **Is this Worker ready to handle production traffic?**

| Property         | Value                                              |
|------------------|----------------------------------------------------|
| Path             | `GET /health/ready`                                |
| Authentication   | None (public, but rate-limited at WAF)             |
| Response Time    | < 500 ms                                           |
| Use Case         | Deployment readiness gates, uptime monitors        |
| Failure Meaning  | A critical dependency is unavailable               |

This endpoint performs lightweight connectivity checks against all critical dependencies. It does **not** perform data reads or writes. It uses `ping`-style operations or binding existence checks.

**Checks Performed:**

| Dependency         | Check Method                                           | Timeout |
|--------------------|--------------------------------------------------------|---------|
| D1 Database        | `SELECT 1` on D1 binding                              | 300 ms  |
| R2 Storage         | `HEAD` on a known sentinel object                     | 300 ms  |
| KV Namespace       | `GET` on a known health-check key                     | 200 ms  |
| Gemini API         | Cached result from `ai-health-probe` Worker (KV)      | 50 ms   |
| Cloudflare Queue   | Binding existence check (no message send)             | 50 ms   |

**Success Response (HTTP 200):**
```json
{
  "status": "ready",
  "version": "1.4.2",
  "timestamp": "2025-01-15T10:32:47.456Z",
  "checks": {
    "d1_database": "ok",
    "r2_storage": "ok",
    "kv_namespace": "ok",
    "gemini_api": "ok",
    "cloudflare_queue": "ok"
  }
}
```

**Degraded Response (HTTP 503):**

If any single critical dependency fails, the endpoint returns `503 Service Unavailable`:
```json
{
  "status": "not_ready",
  "version": "1.4.2",
  "timestamp": "2025-01-15T10:32:47.456Z",
  "checks": {
    "d1_database": "ok",
    "r2_storage": "error",
    "kv_namespace": "ok",
    "gemini_api": "ok",
    "cloudflare_queue": "ok"
  },
  "errors": [
    {
      "dependency": "r2_storage",
      "message": "Sentinel object HEAD request timed out",
      "duration_ms": 301
    }
  ]
}
```

---

### Tier 3: `/health/detailed` — Detailed Diagnostics

The detailed endpoint answers: **What is the exact health and performance of every subsystem?**

| Property         | Value                                              |
|------------------|----------------------------------------------------|
| Path             | `GET /health/detailed`                             |
| Authentication   | Required — Admin JWT or internal service token     |
| Response Time    | < 2 seconds                                        |
| Use Case         | Operator investigation, incident debugging         |
| Failure Meaning  | Individual subsystem degradation detail            |

This endpoint performs actual data operations and measures real latency per dependency. It is **not suitable** for high-frequency polling due to its I/O overhead. Access is restricted to admin tokens to prevent information disclosure.

**Checks Performed:**

| Dependency         | Operation                                           | Metric Returned             |
|--------------------|-----------------------------------------------------|-----------------------------|
| D1 Database        | `SELECT COUNT(*) FROM content_items`               | `latency_ms`, `row_count`   |
| R2 Storage         | Write + Read + Delete a test object                | `write_ms`, `read_ms`       |
| KV Namespace       | Write + Read + Delete a test key                   | `write_ms`, `read_ms`       |
| Gemini API         | Single-sentence inference request                  | `latency_ms`, `model_used`  |
| Cloudflare Queue   | Enqueue + immediate check (no consumer)            | `enqueue_ms`                |
| Worker CPU budget  | Last 10 invocation CPU times (from Analytics Engine)| `p50_ms`, `p95_ms`         |

**Success Response (HTTP 200):**
```json
{
  "status": "healthy",
  "version": "1.4.2",
  "environment": "production",
  "timestamp": "2025-01-15T10:32:47.456Z",
  "uptime_seconds": 86400,
  "checks": {
    "d1_database": {
      "status": "ok",
      "latency_ms": 18,
      "row_count": 48291
    },
    "r2_storage": {
      "status": "ok",
      "write_ms": 45,
      "read_ms": 22
    },
    "kv_namespace": {
      "status": "ok",
      "write_ms": 8,
      "read_ms": 4
    },
    "gemini_api": {
      "status": "ok",
      "latency_ms": 1240,
      "model_used": "gemini-1.5-flash"
    },
    "cloudflare_queue": {
      "status": "ok",
      "enqueue_ms": 12
    },
    "worker_cpu": {
      "status": "ok",
      "p50_ms": 12,
      "p95_ms": 38
    }
  }
}
```

---

## Health Check Response Format

All health check endpoints use a consistent JSON response format:

### Top-Level Fields

| Field         | Type    | Always Present | Description                                              |
|---------------|---------|---------------|----------------------------------------------------------|
| `status`      | string  | ✅            | `ok`, `ready`, `not_ready`, `healthy`, `degraded`, `unhealthy` |
| `version`     | string  | ✅            | Application version from package.json                    |
| `timestamp`   | string  | ✅            | ISO 8601 UTC timestamp of the check                      |
| `environment` | string  | ❌            | `production` or `staging` (detailed endpoint only)       |
| `checks`      | object  | ✅ (ready/detailed)| Per-dependency check results                        |
| `errors`      | array   | ❌            | Present when `status` is not `ok`/`ready`/`healthy`      |

### Status Values

| Status       | HTTP Code | Meaning                                                  |
|--------------|-----------|----------------------------------------------------------|
| `ok`         | 200       | Liveness check passed                                    |
| `ready`      | 200       | All dependencies available                               |
| `not_ready`  | 503       | One or more dependencies unavailable                     |
| `healthy`    | 200       | All detailed checks passed within thresholds             |
| `degraded`   | 200       | All critical checks pass; non-critical checks elevated   |
| `unhealthy`  | 503       | Critical dependency failure                              |

> [!NOTE]
> The `degraded` status returns HTTP 200 because the service is still functional. Monitoring systems should alert on `degraded` separately from `unhealthy`. The distinction matters for on-call routing.

---

## Cloudflare Health Checks Configuration

Cloudflare's built-in [Health Checks](https://developers.cloudflare.com/health-checks/) are configured at the DNS/load balancing layer for origin health monitoring.

### Configuration

| Setting           | Value                         |
|-------------------|-------------------------------|
| Check path        | `/health/ready`               |
| Method            | `GET`                         |
| Expected status   | `200`                         |
| Interval          | 60 seconds                    |
| Timeout           | 5 seconds                     |
| Retries           | 2                             |
| Consecutive fails | 2 before marking unhealthy    |
| Consecutive passes| 2 before marking healthy      |
| Notification      | Email + webhook to Slack      |

### Origin Pool Configuration

```
Pool: padhaku-production-primary
  Origin: workers.padhaku.dev (Cloudflare Workers)
  Health Check: /health/ready
  Weight: 100

Pool: padhaku-production-fallback
  Origin: workers-fallback.padhaku.dev
  Health Check: /health/ready
  Weight: 0 (receives traffic only if primary pool fails)
```

---

## External Uptime Monitoring

In addition to Cloudflare's internal health checks, Padhaku-Core uses external uptime monitoring to detect edge cases where Cloudflare's own infrastructure may be affected.

### UptimeRobot Configuration

| Monitor               | URL                              | Interval | Alert Contacts         |
|-----------------------|----------------------------------|----------|------------------------|
| API Liveness          | `https://api.padhaku.dev/health` | 5 min    | On-call, Slack         |
| API Readiness         | `https://api.padhaku.dev/health/ready` | 5 min | On-call, Slack    |
| Public Web App        | `https://padhaku.dev`            | 5 min    | On-call, Slack         |
| Status Page           | `https://status.padhaku.dev`     | 5 min    | Platform Lead          |

### Better Uptime Configuration

Better Uptime is used for incident management and the public status page.

| Monitor Type          | Target                           | Interval | Escalation          |
|-----------------------|----------------------------------|----------|---------------------|
| HTTP (keyword check)  | `/health` — keyword: `"ok"`      | 1 min    | PagerDuty           |
| HTTP (status)         | `/health/ready` — expect 200     | 2 min    | PagerDuty + Slack   |
| Heartbeat             | AI health probe cron             | 10 min   | Slack               |

### External Monitor Frequency Recommendations

| Check Type            | Recommended Frequency | Rationale                                   |
|-----------------------|-----------------------|---------------------------------------------|
| Liveness (`/health`)  | Every 1–2 minutes     | Low overhead; fast failure detection        |
| Readiness (`/health/ready`) | Every 2–5 minutes | Slightly heavier; I/O checks included     |
| Detailed (`/health/detailed`) | Every 10 minutes | Heavier I/O; not suitable for sub-minute  |
| AI probe (cron-based) | Every 5 minutes       | Balance between coverage and API quota     |

> [!IMPORTANT]
> External monitors should originate from **multiple geographic regions** to distinguish regional Cloudflare issues from global platform failures. Configure UptimeRobot and Better Uptime to probe from at least: North America, Europe, and Asia-Pacific.

---

## Health Check Implementation Notes

### Caching the Gemini API Health Check

The `/health/ready` endpoint reads the Gemini API health status from KV rather than calling the Gemini API directly on every check. The `ai-health-probe` Worker writes a fresh result to KV every 5 minutes with a 10-minute TTL. This prevents rate-limit exhaustion from health check traffic.

```
KV Key:   health:gemini_api:status
KV Value: {"status": "ok", "latency_ms": 1240, "checked_at": "2025-01-15T10:30:00Z"}
TTL:      600 seconds (10 minutes)
```

### Avoiding Health Check Amplification

Health check endpoints must not trigger:
- AI generation requests
- Write operations to D1 (except the `/health/detailed` sentinel write)
- Queue message publishing
- Cache invalidation

Health checks must be **read-only** at the `/health` and `/health/ready` tiers.

---

## Related Documents

- [Monitoring Strategy](./monitoring.md)
- [Logging Architecture](./logging.md)
- [Metrics Framework](./metrics.md)

---

## References

- [Cloudflare Health Checks](https://developers.cloudflare.com/health-checks/)
- [Cloudflare Load Balancing](https://developers.cloudflare.com/load-balancing/)
- [UptimeRobot Documentation](https://uptimerobot.com/help/)
- [Better Uptime Documentation](https://betteruptime.com/docs)
