# Platform Limits — Padhaku-Core

![Cloudflare](https://img.shields.io/badge/Platform-Cloudflare-F38020?style=flat-square&logo=cloudflare)
![Reference](https://img.shields.io/badge/Type-Reference-6366F1?style=flat-square)

## Overview

This document is the canonical reference for all Cloudflare platform limits relevant to Padhaku-Core. Understanding these limits is critical for architecting features that remain within operational boundaries, designing graceful degradation behaviors, and planning capacity upgrades before limits are hit in production.

Limits are categorized by service and annotated with whether they are **hard limits** (enforced by the platform; cannot be exceeded) or **soft limits** (advisory; can be raised by contacting Cloudflare or upgrading plans).

---

## Cloudflare Workers Limits

| Limit | Free Plan | Workers Paid (Bundled) | Workers Paid (Unbound) | Type |
|---|---|---|---|---|
| **Requests per day** | 100,000 | Unlimited | Unlimited | Soft (free) |
| **CPU time per request** | 10ms | 50ms | 30,000ms | Hard |
| **Memory per isolate** | 128 MB | 128 MB | 128 MB | Hard |
| **Script bundle size (compressed)** | 1 MB | 10 MB | 10 MB | Hard |
| **Script bundle size (uncompressed)** | 5 MB | 50 MB | 50 MB | Hard |
| **Subrequests per invocation** | 50 | 1,000 | 1,000 | Hard |
| **Concurrent connections** | 6 | 6 | 6 | Hard |
| **Environment variable size** | 5 KB | 5 KB | 5 KB | Hard |
| **Number of Workers** | 100 | 500 | 500 | Soft |
| **Script startup time** | 400ms | 400ms | 400ms | Hard |
| **Request body size** | 100 MB | 100 MB | 100 MB | Hard |
| **Response body size** | Unlimited (streaming) | Unlimited | Unlimited | — |
| **Cron trigger minimum interval** | 1 minute | 1 minute | 1 minute | Hard |

> [!IMPORTANT]
> **What happens when CPU time is exceeded?** The Worker is terminated mid-execution and the client receives a `503 Service Unavailable` response. No partial writes are committed. For AI agent Workers using Gemini API (I/O-bound), the CPU time counter pauses during `await fetch()` — the 30-second wall-clock limit is what practically constrains AI agent invocations.

---

## Cloudflare D1 Limits

| Limit | Free Tier | Workers Paid | Type |
|---|---|---|---|
| **Storage per database** | 500 MB | 10 GB | Hard |
| **Maximum databases per account** | 10 | 50,000 | Hard |
| **Row reads per day** | 5,000,000 | 25,000,000,000 | Soft (metered paid) |
| **Row writes per day** | 100,000 | 50,000,000 | Soft (metered paid) |
| **Maximum query execution time** | 30 seconds | 30 seconds | Hard |
| **Maximum rows returned per query** | 100,000 | 100,000 | Hard |
| **Maximum SQL statement size** | 100 KB | 100 KB | Hard |
| **Maximum bound parameters** | 100 | 100 | Hard |
| **Batch size (DB.batch)** | 100 statements | 100 statements | Hard |
| **Time Travel retention window** | 30 days | 30 days | Hard |

> [!WARNING]
> **What happens when row reads are exhausted?** On the free tier, D1 queries will return `Too Many Requests` errors for the remainder of the day once the 5M/day limit is reached. On the paid tier, usage is metered and billed — there is no hard cutoff, but costs accumulate. Monitor daily row-read metrics and expand KV caching before hitting 70% of the free-tier limit.

---

## Cloudflare KV Limits

| Limit | Free Tier | Workers Paid | Type |
|---|---|---|---|
| **Storage total** | 1 GB | Unlimited ($0.50/GB-mo) | Soft |
| **Read operations per day** | 100,000 | Unlimited | Soft (metered paid) |
| **Write operations per day** | 1,000 | Unlimited | Soft (metered paid) |
| **Delete operations per day** | 1,000 | Unlimited | Soft (metered paid) |
| **List operations per day** | 1,000 | Unlimited | Soft (metered paid) |
| **Maximum key size** | 512 bytes | 512 bytes | Hard |
| **Maximum value size** | 25 MB | 25 MB | Hard |
| **Maximum TTL** | None (indefinite) | None (indefinite) | — |
| **Minimum TTL** | 60 seconds | 60 seconds | Hard |
| **Write propagation latency** | ≤60 seconds | ≤60 seconds | SLA |
| **Keys per namespace** | Unlimited | Unlimited | — |

> [!WARNING]
> **What happens when KV operations are exhausted?** On the free tier, KV operations return errors once daily limits are hit. Since KV is used for session management, exhausting the read limit would cause all authenticated users to be treated as unauthenticated. Session reads should be cached in-memory within a Worker invocation when the same session key is checked multiple times per request.

---

## Cloudflare R2 Limits

| Limit | Free Tier | Paid | Type |
|---|---|---|---|
| **Storage total** | 10 GB/month | Unlimited ($0.015/GB-mo) | Soft |
| **Class A operations (PUT, POST, LIST)** | 1,000,000/month | Unlimited ($4.50/million) | Soft |
| **Class B operations (GET, HEAD)** | 10,000,000/month | Unlimited ($0.36/million) | Soft |
| **Egress to internet** | **Free** | **Free** | Hard (always free) |
| **Maximum object size** | 5 TB | 5 TB | Hard |
| **Minimum multipart part size** | 5 MB | 5 MB | Hard |
| **Maximum multipart parts** | 10,000 | 10,000 | Hard |
| **Maximum key length** | 1,024 bytes | 1,024 bytes | Hard |
| **Custom metadata size** | 8 KB | 8 KB | Hard |

---

## Cloudflare Pages Limits

| Limit | Free | Paid (Pro) | Type |
|---|---|---|---|
| **Build time per deployment** | 20 minutes | 20 minutes | Hard |
| **Concurrent builds** | 1 | 5 | Hard |
| **Deployments per month** | 500 | 5,000 | Hard |
| **Sites per account** | Unlimited | Unlimited | — |
| **Custom domains per project** | 100 | 250 | Hard |
| **File size limit (assets)** | 25 MB | 25 MB | Hard |
| **Bandwidth** | Unlimited | Unlimited | Always free |
| **Functions request limit** | 100,000/day | Unlimited | Soft |

---

## Cloudflare AI Gateway Limits

| Limit | Free | Paid | Type |
|---|---|---|---|
| **Log storage** | 100,000 logs | 10,000,000 logs | Soft |
| **Requests through gateway** | Unlimited | Unlimited | — |
| **Cache TTL (AI responses)** | Configurable | Configurable | — |
| **Rate limiting (custom)** | Per gateway config | Per gateway config | Configurable |

---

## Cloudflare Queues Limits

| Limit | Free | Type |
|---|---|---|
| **Messages per month** | 1,000,000 | Soft |
| **Maximum message size** | 128 KB | Hard |
| **Maximum batch size** | 100 messages | Hard |
| **Message retention** | 4 days | Hard |
| **Maximum delivery attempts** | 100 | Hard |

---

## Hard Limits vs Soft Limits

| Category | Hard Limits | Soft Limits |
|---|---|---|
| **Definition** | Enforced by the platform runtime; cannot be bypassed | Advisory limits; can be increased by upgrading plan or contacting Cloudflare support |
| **Examples** | CPU time per request, memory per isolate, max object size | Requests per day (free), databases per account, storage totals |
| **Behaviour on breach** | Request terminated, error returned immediately | Metered billing begins, or `429 Too Many Requests` returned |
| **Mitigation** | Architecture changes required | Plan upgrade, efficiency optimization, or Cloudflare sales engagement |

---

## Limit Monitoring and Alerting

| Service | Monitoring Location | Recommended Alert Threshold |
|---|---|---|
| Workers CPU | Cloudflare Dashboard → Workers Analytics | Average CPU > 40ms (Bundled plan) |
| D1 Row Reads | Cloudflare Dashboard → D1 Metrics | >70% of daily free tier limit |
| KV Operations | Cloudflare Dashboard → Workers Analytics | >80% of daily free tier limit |
| R2 Storage | Cloudflare Dashboard → R2 Metrics | >80% of free tier storage |
| Pages Builds | Cloudflare Dashboard → Pages | >400 deployments/month |

---

## Related Documents

- [Cost Optimization](./cost-optimization.md)
- [Workers Documentation](./workers.md)
- [D1 Database Guide](./d1.md)
- [KV Namespace Guide](./kv.md)
- [R2 Storage Guide](./r2.md)

---

## References

- [Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)
- [D1 Limits](https://developers.cloudflare.com/d1/platform/limits/)
- [KV Limits](https://developers.cloudflare.com/kv/platform/limits/)
- [R2 Pricing and Limits](https://developers.cloudflare.com/r2/pricing/)
- [Pages Limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Queues Limits](https://developers.cloudflare.com/queues/platform/limits/)
