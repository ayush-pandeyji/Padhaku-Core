# Operations Runbook

Operational procedures for resolving platform alerts and maintaining reliability.

---

## 1. Alert: High Error Rate (>1%)
1. Open the Cloudflare Dashboard and navigate to Workers Metrics.
2. Query logs filtering by status code `>= 500`.
3. Check if the D1 database binding limits are saturated. If so, apply query optimization indexes.

## 2. Alert: AI Budget Exceeded
1. Verify CostTracker logs in stdout.
2. If daily cost > $10.00, check for runaway user agent loops.
3. Update the sliding window rate limiter in ConfigurationService to lower request ceilings if necessary.
