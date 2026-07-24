# Observability and Telemetry Guide

How to monitor system health and query telemetry.

---

## 1. Metrics Endpoint
Query gathered latency and KV hit rates:
- **Route**: `GET /api/v1/observability/metrics`
- **Output fields**:
  - `requestCount`: Total HTTP requests logged.
  - `cacheHitRate`: Ratio of KV cache hits.
  - `aiCostsSumUSD`: Cumulative USD expenditure.

## 2. Health Endpoints
- **Liveness**: `/api/v1/observability/health/liveness`
- **Readiness**: `/api/v1/observability/health/readiness`
