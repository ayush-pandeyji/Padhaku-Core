# Metrics Framework

![Status](https://img.shields.io/badge/status-stable-brightgreen)
![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-orange)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

## Overview

This document defines the metrics framework for Padhaku-Core. Metrics provide quantitative, time-series data about the platform's behaviour — complementing logs (events) and traces (request paths). The metrics framework covers metric types, naming conventions, key metric definitions, the Cloudflare Analytics Engine backend, dashboard design, and SLI/SLO definitions.

All metrics are emitted from Cloudflare Workers at runtime and stored in Cloudflare Analytics Engine datasets.

---

## Metric Types

Padhaku-Core uses three fundamental metric types, aligned with industry conventions:

### Counter

A counter is a **monotonically increasing value** that only ever goes up (and resets to zero on Worker restart). Counters measure total occurrences of an event over time.

- **When to use:** Counting events that accumulate (requests, errors, generated items)
- **Query pattern:** Rate-of-change over time (using SQL window functions against Analytics Engine)
- **Example:** `requests_total` — total HTTP requests received

### Gauge

A gauge is a **point-in-time snapshot** of a value that can go up or down. Gauges reflect the current state of something.

- **When to use:** Measuring instantaneous state (queue depth, active jobs, cache ratio)
- **Query pattern:** Direct value at a point in time, or average over a window
- **Example:** `review_queue_depth` — number of items currently awaiting review

### Histogram

A histogram records a **distribution of values** for a measurement. It buckets observations and enables percentile calculations (p50, p95, p99).

- **When to use:** Measuring durations, sizes, or any value where distribution matters
- **Query pattern:** Percentile calculations across time windows
- **Example:** `request_duration_ms` — HTTP request latency distribution

---

## Metric Naming Convention

All metrics follow a consistent naming convention:

```
{domain}_{noun}_{unit}_{type}
```

| Component | Description                                   | Example        |
|-----------|-----------------------------------------------|----------------|
| domain    | Service area (ai, db, http, pipeline, cache)  | `ai`           |
| noun      | What is being measured                         | `generation`   |
| unit      | The unit of measurement (ms, bytes, total)    | `duration`     |
| type      | Metric type suffix (total, count, ratio, ms)  | `ms`           |

**Examples:**
- `http_requests_total` — Counter
- `ai_generation_duration_ms` — Histogram
- `pipeline_queue_depth` — Gauge
- `kv_cache_hit_ratio` — Gauge

---

## Key Counters

Counters are the most fundamental metric type in Padhaku-Core. Each counter has a set of associated **labels** (dimensions) that enable filtering and grouping in dashboards.

| Metric Name                   | Labels                                 | Description                                  |
|-------------------------------|----------------------------------------|----------------------------------------------|
| `http_requests_total`         | `worker`, `method`, `status_code`, `path_prefix` | Total HTTP requests received          |
| `http_errors_total`           | `worker`, `error_type`, `status_code`  | Total HTTP error responses                   |
| `ai_generations_total`        | `model`, `content_type`, `subject`     | Total AI generation requests                 |
| `ai_generation_failures_total`| `model`, `failure_reason`              | Total AI generation failures                 |
| `ai_retries_total`            | `model`, `attempt_number`              | Total AI generation retry attempts           |
| `content_published_total`     | `content_type`, `subject`, `grade`     | Total content items successfully published   |
| `content_rejected_total`      | `stage`, `rejection_reason`            | Total content items rejected in pipeline     |
| `content_duplicates_total`    | `similarity_bucket`                    | Total duplicate content detections           |
| `db_queries_total`            | `database`, `operation`, `table`       | Total D1 database queries                    |
| `db_errors_total`             | `database`, `operation`, `error_code`  | Total D1 database errors                     |
| `queue_messages_total`        | `queue_name`, `status`                 | Total Queue messages processed               |
| `auth_failures_total`         | `failure_reason`, `endpoint`           | Total authentication/authorization failures  |

---

## Key Gauges

Gauges represent the current state of the system at a point in time.

| Metric Name                   | Labels                     | Description                                     |
|-------------------------------|----------------------------|-------------------------------------------------|
| `pipeline_active_jobs`        | `stage`, `content_type`    | Number of active pipeline jobs per stage        |
| `pipeline_queue_depth`        | `queue_name`               | Current depth of the content processing queue   |
| `pipeline_review_queue_depth` | `reviewer_type`            | Items awaiting human/automated review           |
| `ai_agents_active`            | `agent_type`, `model`      | Number of AI agents currently processing        |
| `kv_cache_hit_ratio`          | `namespace`, `key_prefix`  | Rolling 5-minute KV cache hit ratio             |
| `db_connection_pool_used`     | `database`                 | (Reserved for future pooled connection support) |
| `worker_cpu_budget_remaining` | `worker`                   | Remaining CPU budget as percentage              |

---

## Key Histograms

Histograms capture the distribution of measured values, enabling percentile-based analysis.

| Metric Name                    | Labels                           | Unit | Description                               |
|--------------------------------|----------------------------------|------|-------------------------------------------|
| `http_request_duration_ms`     | `worker`, `method`, `path_prefix`| ms   | End-to-end HTTP request latency           |
| `ai_generation_duration_ms`    | `model`, `content_type`          | ms   | Time for Gemini API to return completion  |
| `db_query_duration_ms`         | `database`, `operation`, `table` | ms   | D1 SQL query execution time               |
| `kv_operation_duration_ms`     | `namespace`, `operation`         | ms   | KV read/write operation latency           |
| `r2_operation_duration_ms`     | `bucket`, `operation`            | ms   | R2 object read/write latency              |
| `queue_processing_duration_ms` | `queue_name`, `stage`            | ms   | Time to process a single queue message    |
| `pipeline_stage_duration_ms`   | `stage`, `content_type`          | ms   | Time spent in each pipeline stage         |
| `ai_token_count`               | `model`, `token_type`            | tokens | Prompt and completion token distribution|

### Histogram Bucket Boundaries

Analytics Engine stores raw observations rather than pre-bucketed histograms. Percentiles are computed at query time using Analytics Engine SQL. The following logical bucket boundaries guide anomaly classification:

| Metric                      | p50 Target | p95 Target | p99 Target | Alert Threshold     |
|-----------------------------|------------|------------|------------|---------------------|
| `http_request_duration_ms`  | < 200 ms   | < 800 ms   | < 2000 ms  | p95 > 1000 ms       |
| `ai_generation_duration_ms` | < 2000 ms  | < 8000 ms  | < 15000 ms | p95 > 10000 ms      |
| `db_query_duration_ms`      | < 20 ms    | < 100 ms   | < 300 ms   | p95 > 150 ms        |
| `queue_processing_duration_ms` | < 5000 ms | < 20000 ms | < 60000 ms | p95 > 30000 ms    |

---

## Cloudflare Analytics Engine as Metrics Backend

[Cloudflare Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/) stores all Padhaku-Core custom metrics. It is a time-series columnar store built into the Cloudflare platform.

### Dataset Configuration

```toml
# wrangler.toml (all Workers)
[[analytics_engine_datasets]]
binding = "ANALYTICS"
dataset = "padhaku_metrics_v1"
```

### Writing Metrics

Metrics are written using the `writeDataPoint` method from within Workers:

```
// Conceptual metric emission (architecture reference only)
env.ANALYTICS.writeDataPoint({
  blobs: [
    "http_requests_total",          // blob1: metric name
    "padhaku-content-agent",        // blob2: worker name
    "production",                   // blob3: environment
    "200"                           // blob4: status code label
  ],
  doubles: [1, 245],               // double1: count (1), double2: duration_ms (245)
  indexes: ["POST /api/v1/content/generate"]  // high-cardinality index
});
```

### Querying via SQL API

```sql
-- Request rate per minute (last 30 minutes)
SELECT
  toStartOfInterval(timestamp, INTERVAL '1' MINUTE) AS bucket,
  SUM(double1) AS request_count
FROM padhaku_metrics_v1
WHERE blob1 = 'http_requests_total'
  AND blob3 = 'production'
  AND timestamp > NOW() - INTERVAL '30' MINUTE
GROUP BY bucket
ORDER BY bucket ASC

-- AI generation p95 latency (last 1 hour)
SELECT
  quantileWeighted(0.95)(double2, double1) AS p95_duration_ms
FROM padhaku_metrics_v1
WHERE blob1 = 'ai_generation_duration_ms'
  AND timestamp > NOW() - INTERVAL '1' HOUR
```

### Retention and Limits

| Property          | Value                                                |
|-------------------|------------------------------------------------------|
| Data retention    | 90 days                                              |
| Write rate        | Up to 25 data points per Worker invocation           |
| Blob columns      | 10 (blob1–blob10)                                    |
| Double columns    | 10 (double1–double10)                                |
| Index columns     | 1                                                    |
| Query API         | GraphQL and SQL (via Cloudflare API)                 |

---

## Dashboard Design

Padhaku-Core maintains a set of purpose-built observability dashboards. Dashboards are defined as code in `infra/dashboards/` and should be reviewed on any significant metrics schema change.

### Dashboard 1: Platform Overview

**Audience:** On-call engineers, platform leads  
**Refresh Rate:** 1 minute

| Panel                    | Chart Type    | Metric(s)                                      |
|--------------------------|---------------|------------------------------------------------|
| Request Rate             | Line chart    | `http_requests_total` (per minute)             |
| Error Rate               | Line + threshold | `http_errors_total` / `http_requests_total` |
| p50 / p95 / p99 Latency  | Multi-line    | `http_request_duration_ms` percentiles         |
| Active Pipeline Jobs     | Gauge         | `pipeline_active_jobs` (sum)                   |
| Queue Depth              | Gauge + trend | `pipeline_queue_depth`                         |
| Content Published (24h)  | Stat          | `content_published_total` (rolling 24h)        |

### Dashboard 2: AI Pipeline Health

**Audience:** AI team, on-call engineers  
**Refresh Rate:** 2 minutes

| Panel                       | Chart Type   | Metric(s)                                          |
|-----------------------------|--------------|-----------------------------------------------------|
| AI Generation Success Rate  | Line + SLO   | `ai_generations_total` vs failures                 |
| AI Generation Latency       | Heatmap      | `ai_generation_duration_ms`                        |
| Token Usage Rate            | Line         | `ai_token_count` (per hour, by model)              |
| Active AI Agents            | Gauge        | `ai_agents_active` (by agent type)                 |
| Retry Rate                  | Line         | `ai_retries_total`                                 |
| Rejection Rate              | Pie chart    | `content_rejected_total` (by rejection reason)     |

### Dashboard 3: Infrastructure Health

**Audience:** Infrastructure team, on-call  
**Refresh Rate:** 5 minutes

| Panel                    | Chart Type  | Metric(s)                                     |
|--------------------------|-------------|-----------------------------------------------|
| D1 Query Latency         | Line        | `db_query_duration_ms` p50/p95                |
| D1 Error Rate            | Line        | `db_errors_total` / `db_queries_total`        |
| KV Cache Hit Ratio       | Gauge + line| `kv_cache_hit_ratio`                          |
| R2 Operation Latency     | Line        | `r2_operation_duration_ms` p50/p95            |
| Worker CPU Time          | Heatmap     | `worker_cpu_budget_remaining`                 |

### Dashboard 4: Content Quality

**Audience:** Content team, product managers  
**Refresh Rate:** 15 minutes

| Panel                        | Chart Type | Metric(s)                                   |
|------------------------------|------------|---------------------------------------------|
| Content Published (by type)  | Bar chart  | `content_published_total` by `content_type` |
| Rejection Rate by Stage      | Stacked bar| `content_rejected_total` by `stage`         |
| Duplicate Detection Rate     | Line       | `content_duplicates_total`                  |
| Review Queue Depth           | Gauge      | `pipeline_review_queue_depth`               |
| Pipeline Stage Durations     | Box plot   | `pipeline_stage_duration_ms` by `stage`     |

---

## SLI/SLO Definitions

Service Level Indicators (SLIs) are the metrics we measure. Service Level Objectives (SLOs) are the targets we commit to.

### SLO 1: API Availability

| Property | Value                                            |
|----------|--------------------------------------------------|
| SLI      | Percentage of HTTP requests returning non-5xx    |
| SLO      | ≥ 99.9% over any rolling 30-day window           |
| Error budget | 0.1% = ~43.8 minutes of downtime/month       |
| Measurement window | Rolling 30 days                        |
| Alerting | Error budget burn rate > 2× for 1 hour           |

### SLO 2: Content Generation Success Rate

| Property | Value                                                 |
|----------|-------------------------------------------------------|
| SLI      | Percentage of AI generation requests that succeed (no error, valid output) |
| SLO      | ≥ 95% over any rolling 7-day window                  |
| Error budget | 5% of requests may fail                          |
| Measurement window | Rolling 7 days                             |
| Alerting | Success rate drops below 97% for 10 minutes          |

### SLO 3: Review Queue Processing Time

| Property | Value                                                |
|----------|------------------------------------------------------|
| SLI      | Time from content entering review queue to final publish or rejection |
| SLO      | 95th percentile ≤ 60 minutes                        |
| Error budget | 5% of items may exceed 60-minute queue time     |
| Measurement window | Rolling 7 days                            |
| Alerting | p95 queue time exceeds 45 minutes for 15 minutes     |

### SLO 4: API Latency

| Property | Value                                                |
|----------|------------------------------------------------------|
| SLI      | 95th percentile HTTP request duration                |
| SLO      | p95 ≤ 800 ms over any rolling 24-hour window        |
| Error budget | 5% of requests may exceed 800 ms               |
| Measurement window | Rolling 24 hours                          |
| Alerting | p95 exceeds 1000 ms for 5 minutes                   |

### SLO Summary Table

| SLO                          | Target   | Window    | Alert Threshold          |
|------------------------------|----------|-----------|--------------------------|
| API Availability             | 99.9%    | 30 days   | Error budget burn > 2×   |
| Content Generation Success   | 95%      | 7 days    | Success rate < 97%       |
| Review Queue Processing      | p95 ≤ 1h | 7 days   | p95 > 45 min             |
| API Latency (p95)            | ≤ 800 ms | 24 hours  | p95 > 1000 ms            |

---

## Related Documents

- [Monitoring Strategy](./monitoring.md)
- [Logging Architecture](./logging.md)
- [Health Checks](./health-checks.md)
- [Distributed Tracing](./tracing.md)

---

## References

- [Cloudflare Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/)
- [Analytics Engine SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/)
- [Google SRE Book: SLIs, SLOs, SLAs](https://sre.google/sre-book/service-level-objectives/)
- [Prometheus Metric Types](https://prometheus.io/docs/concepts/metric_types/)
