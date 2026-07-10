# ADR-0001: Cloudflare Workers as Serverless Compute Platform

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | infrastructure, compute, serverless, edge, cloudflare |

---

## Context

Padhaku-Core requires a serverless compute platform to host all API endpoints, AI agent pipelines, data transformation workers, and webhook handlers. The platform serves a geographically distributed student and educator base across India and potentially beyond, making latency and cold-start times critical quality-of-service concerns.

The platform's AI-first nature means compute must handle streaming responses, long-running agent chains, and high-concurrency content generation workloads. Infrastructure costs must remain low to support a bootstrapped educational product.

Traditional cloud architectures (EC2, GKE, ECS) introduce operational overhead inconsistent with a small engineering team. Serverless was the clear compute paradigm. The question was: which serverless platform?

---

## Problem Statement

The team needed to select a serverless compute platform that satisfies the following constraints:

- **Zero cold starts** — AI content generation must feel responsive; cold starts above 200ms are unacceptable
- **Global distribution** — requests must be served close to the user, not routed to a single region
- **TypeScript-first** — the entire stack is TypeScript; the runtime must support it natively
- **Integration with storage** — the compute layer must integrate natively with chosen database and object storage
- **Cost efficiency** — free tier should support development and early-stage production traffic

---

## Decision

**We will use Cloudflare Workers as the primary serverless compute platform for all Padhaku-Core backend services.**

Cloudflare Workers run at the network edge in 300+ global locations using V8 isolates rather than containers. This eliminates cold starts entirely (V8 isolate spin-up is sub-millisecond), distributes compute globally by default, and integrates natively with Cloudflare D1, R2, and KV through Worker bindings — no network round-trips between compute and storage.

All API endpoints, background processors, scheduled tasks (Cron Triggers), and AI agent orchestration pipelines will be deployed as Cloudflare Workers or Durable Objects.

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **AWS Lambda** | Mature ecosystem, extensive tooling, large community | Cold starts (100–500ms), region-locked by default, costly egress, no native edge distribution, no SQLite binding |
| **Vercel Edge Functions** | Great DX, Next.js integration, global edge | Vendor-locked to Vercel/Next.js, limited runtime capabilities, no native D1/R2 equivalent, higher cost at scale |
| **Deno Deploy** | TypeScript-native, good performance, open source runtime | Smaller ecosystem, fewer integrations, no equivalent of R2/D1/KV native bindings, less mature |
| **Google Cloud Run** | Flexible containers, deep GCP integration | Container cold starts, regional deployment by default, operational overhead, higher baseline cost |
| **Self-hosted Node.js (VPS)** | Full control, no vendor lock-in | Operational overhead, no auto-scaling, single region unless complex CDN setup, infrastructure management burden |

---

## Consequences

### Positive

- **0ms cold starts** — V8 isolates are pre-warmed; every request is served instantly regardless of traffic patterns
- **Global distribution by default** — Workers deploy to 300+ PoPs; no region configuration required
- **Native bindings** — D1, R2, KV, Durable Objects, and Queues are accessible as in-process bindings, not remote API calls
- **Cost efficiency** — 100,000 free requests/day on the free tier; Workers Paid is $5/month with 10M requests included
- **TypeScript support** — first-class TypeScript and ESM module support with Wrangler CLI
- **Security isolation** — V8 isolates provide strong sandboxing between requests without container overhead
- **Wrangler DX** — local development, secrets management, deployment, and tail logging via a single CLI

### Negative

- **Runtime constraints** — Workers run in a restricted V8 environment; Node.js built-in modules (`fs`, `net`, `child_process`) are unavailable
- **CPU time limits** — 30ms CPU time on free tier, 30 seconds on paid; long-running synchronous AI calls must be streamed or offloaded
- **Memory limits** — 128MB per Worker invocation; large in-memory datasets are not feasible
- **No persistent state in Workers** — stateful logic requires Durable Objects or external storage (D1, KV, R2)

### Risks

- **Vendor lock-in** — deep integration with Cloudflare-specific APIs (bindings, Durable Objects) creates migration friction if the team ever needs to leave Cloudflare
- **Runtime compatibility** — some npm packages assume a Node.js runtime and may require polyfills or replacement
- **Cloudflare platform reliability** — the entire backend depends on Cloudflare's uptime and SLA

---

## Future Impact

- All backend services in Padhaku-Core **must be designed for the Workers runtime** — no Node.js assumptions
- AI agent pipelines that exceed CPU time limits should use **Workers with Queues** or **Durable Objects** for state management
- Future services (mobile API, admin panel backend, webhook processors) will all be deployed as Workers
- The choice of Cloudflare as the compute layer **anchors storage decisions** — D1, R2, and KV are the natural storage companions (see ADR-0003, ADR-0004, ADR-0005)
- Scheduled tasks (daily content generation, cache warming, report aggregation) use **Cron Triggers** on Workers

---

## References

- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Workers Runtime APIs](https://developers.cloudflare.com/workers/runtime-apis/)
- [V8 Isolates vs. Containers](https://blog.cloudflare.com/cloud-computing-without-containers/)
- [Wrangler CLI Documentation](https://developers.cloudflare.com/workers/wrangler/)
- [Workers Pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)

---

*Related ADRs: [ADR-0002 — Hono Framework](0002-hono-framework.md) · [ADR-0003 — Cloudflare D1](0003-cloudflare-d1.md) · [ADR-0004 — Cloudflare R2](0004-cloudflare-r2.md) · [ADR-0005 — Cloudflare KV](0005-cloudflare-kv.md)*
*[← Back to ADR Index](README.md)*
