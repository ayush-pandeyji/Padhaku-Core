# Infrastructure Operations & Monitoring Guide

This guide details how to monitor, diagnose, and maintain the `padhaku-core-api` Worker in production.

---

## 📈 Observability & Dashboards

SREs should monitor these metrics inside the Cloudflare Dashboard and log aggregators:

1. **Request Volumetrics**: Check for spikes in HTTP 5xx errors (indicating uncaught exceptions) or HTTP 429 errors (indicating rate limiting thresholds hit).
2. **CPU & Duration**: Check median and 99th percentile execution time. Hono gateway routing should resolve under 15ms.
3. **D1 Queries Latency**: D1 metrics show read/write counts and execution latency. Keep queries optimized using proper indexing.
4. **Queue Latency & Age**: Monitor queue metrics for message backlogs or increases in message age, which indicates processing bottlenecks.

---

## 🪵 Live Logging & Tailing

### 1. Wrangler Tail
Stream logs in real-time from the production environment:
```bash
npx wrangler tail --env production
```
All logs are emitted as structured JSON objects containing correlation IDs (`traceId`), request details, levels, and service names.

### 2. Log Aggregation Integration
For enterprise scale, configure **Logpush** in the Cloudflare dashboard to automatically stream all Worker execution logs to destinations like Datadog, AWS S3, or Google Cloud Logging.

---

## 🚨 Alerting Thresholds

We recommend setting up the following alerting rules in Cloudflare Alerts or your log aggregator:

* **High Error Rate Alert**: Trigger alert when HTTP 5xx errors exceed 1% of total traffic over a 5-minute window.
* **Database Execution Latency**: Trigger alert when D1 query execution time average exceeds 100ms.
* **Rate Limiting Threshold Alert**: Trigger when HTTP 429 responses exceed 5% of total requests (indicates potential DDoS or crawling activity).
* **DLQ Backlog Alert**: Trigger alert when messages in the Queue Dead Letter Queue (DLQ) are greater than 0.
