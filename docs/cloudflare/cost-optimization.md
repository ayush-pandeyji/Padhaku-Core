# Cost Optimization — Padhaku-Core

![Cost](https://img.shields.io/badge/Focus-Cost_Optimization-brightgreen?style=flat-square)
![Cloudflare](https://img.shields.io/badge/Platform-Cloudflare-F38020?style=flat-square&logo=cloudflare)

## Overview

Padhaku-Core's architecture is designed to maximize value within Cloudflare's free tiers and scale economically to the Workers Paid plan when needed. This document outlines strategies for controlling costs across Workers, D1, KV, R2, and the Gemini AI API — the four primary cost centers of the platform.

---

## Free Tier Limits Summary

| Service | Free Limit | Reset Period |
|---|---|---|
| Workers requests | 100,000 | Per day |
| Workers CPU time | 10ms/invocation | Per request |
| D1 row reads | 5,000,000 | Per day |
| D1 row writes | 100,000 | Per day |
| D1 storage | 500 MB | Account total |
| KV reads | 100,000 | Per day |
| KV writes | 1,000 | Per day |
| KV storage | 1 GB | Account total |
| R2 storage | 10 GB | Account total |
| R2 Class A ops | 1,000,000 | Per month |
| R2 Class B ops | 10,000,000 | Per month |
| R2 egress | Unlimited | Always free |

> [!TIP]
> During early-stage growth (< 50,000 active users/month), Padhaku-Core can operate entirely within the Cloudflare free tier, paying only for Gemini API usage. The upgrade trigger to Workers Paid ($5/month) is primarily driven by CPU time requirements for AI agents, not request volume.

---

## Workers Cost Optimization

### Strategy 1 — Upgrade to Paid (Unbound) Only for AI Workers

Standard request-response Workers (auth, CRUD, content serving) should target the **Bundled** plan (50ms CPU, included in $5/mo Workers Paid). Only Workers executing Gemini inference should be classified as **Unbound** (billed per CPU-ms).

```toml
# Unbound configuration for AI agent Workers only
[usage_model]
# Set to "unbound" in wrangler.toml for AI agent Workers
```

### Strategy 2 — Minimize Cold Path Computation

Move expensive computation (e.g., Markdown rendering, data aggregation) to build time or to a caching layer. Workers should spend CPU time on routing and I/O orchestration, not compute-heavy transforms.

### Strategy 3 — Avoid Redundant Subrequests

Batch D1 queries using `DB.batch([])` instead of sequential individual queries. Each saved subrequest reduces CPU time and D1 row read counts simultaneously.

---

## D1 Cost Optimization

### Cache Hot Data in KV

The most effective D1 cost reduction is avoiding D1 altogether for frequently-read, rarely-mutated data:

| Data Type | Cache TTL | Estimated D1 Read Savings |
|---|---|---|
| Course catalog | 3600s | ~80% reduction |
| Lesson content | 1800s | ~70% reduction |
| Feature flags | 300s | ~95% reduction |
| User public profile | 600s | ~60% reduction |

### Avoid SELECT \* Patterns

Always select only required columns. Cloudflare bills on row reads, not byte reads — but projecting fewer columns reduces response payload size and network time.

```toml
# Prefer:  SELECT id, title, thumbnail_url FROM courses
# Avoid:   SELECT * FROM courses
```

### Choose D1 vs KV Based on Access Pattern

| Data Characteristic | Use D1 | Use KV |
|---|---|---|
| Requires JOIN or filter | ✅ | ❌ |
| Read frequency > 1,000/day per key | ❌ | ✅ |
| Data changes < once per hour | ❌ | ✅ (with TTL) |
| Strong consistency required | ✅ | ❌ |
| Binary/large blob | ❌ | ❌ (use R2) |

---

## R2 Cost Optimization

R2's zero-egress model means media delivery is effectively free. Cost control focuses on storage footprint and Class A (write) operations:

### Compress Before Storing

All images should be compressed and served in WebP format. PDFs should be optimized before upload. A 40% reduction in average asset size translates directly to a 40% reduction in R2 storage costs.

### Deduplicate Assets

Before uploading, compute a content hash (SHA-256) and check if the key already exists in R2. Avoid storing duplicate course materials or AI-generated assets.

### Use R2 for All Media (Never Workers KV)

KV has a 25 MB value limit and is priced per operation. Never store binary assets in KV. R2 is purpose-built for objects and is vastly cheaper at scale.

---

## Gemini AI Cost Tiers

Gemini API is the largest variable cost for Padhaku-Core at scale. Route requests to the appropriate model tier based on task complexity:

| Model | Use Case | Cost Tier |
|---|---|---|
| `gemini-2.0-flash` | Quick explanations, quiz generation, content summarization | Lowest |
| `gemini-2.0-flash-thinking` | Step-by-step problem solving, reasoning tasks | Low-Medium |
| `gemini-2.5-pro` | Complex curriculum design, long-form content generation | Highest |

> [!IMPORTANT]
> Default all AI agent invocations to `gemini-2.0-flash`. Escalate to `gemini-2.5-pro` only when the task explicitly requires long-context reasoning or multi-step planning. A 10× cost difference exists between Flash and Pro tiers.

### AI Gateway Caching

Enable response caching at the Cloudflare AI Gateway level for deterministic AI prompts (e.g., lesson outlines for static content, quiz question templates). A cache hit costs $0; a Gemini API call costs per token.

---

## KV Cost Optimization

### Minimize Write Operations

KV writes are 10× more expensive per operation than reads. Design caching strategies to write once and read many times. Use appropriate TTLs to avoid re-writing unchanged data.

### Batch Feature Flag Reads

Instead of reading individual feature flags per request, cache the entire flag set as a single KV JSON blob and parse client-side. One read per request vs. N reads per flag.

```typescript
// Efficient: single KV read for all flags
const flags = await c.env.FLAGS.get('all-flags', { type: 'json' });

// Inefficient: one KV read per flag
const flagA = await c.env.FLAGS.get('feature:ai-tutor-v2');
const flagB = await c.env.FLAGS.get('feature:gamification-v1');
```

---

## Cost Monitoring

| Method | Frequency | Action |
|---|---|---|
| Cloudflare Dashboard → Analytics | Daily | Review D1 row reads vs. free tier |
| Workers Paid usage graph | Weekly | Identify unexpectedly expensive Workers |
| R2 Metrics dashboard | Monthly | Audit storage growth vs. retention policy |
| Gemini API usage (AI Gateway) | Daily | Flag anomalous token consumption |
| Billing alert (Cloudflare) | Automated | Set budget alert at $20/month threshold |

---

## Related Documents

- [Platform Limits](./platform-limits.md)
- [KV Namespace Guide](./kv.md)
- [D1 Database Guide](./d1.md)
- [R2 Storage Guide](./r2.md)

---

## References

- [Cloudflare Workers Pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [D1 Pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- [R2 Pricing](https://developers.cloudflare.com/r2/pricing/)
- [KV Pricing](https://developers.cloudflare.com/kv/platform/pricing/)
- [Gemini API Pricing](https://ai.google.dev/pricing)
