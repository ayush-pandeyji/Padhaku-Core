# ADR-0005: Cloudflare KV for Global Key-Value Storage

| Field | Value |
|-------|-------|
| Date | 2026-07-10 |
| Status | ✅ Approved |
| Deciders | Core Team |
| Tags | storage, kv, cache, sessions, feature-flags, cloudflare, edge |

---

## Context

Padhaku-Core requires a globally distributed key-value store for several use cases where relational database queries (D1) are too slow or structurally inappropriate, and where object storage (R2) is too heavyweight. The target use cases include:

- **Session data** — authenticated user sessions must be validated on every request with minimal latency
- **Cache layer** — frequently accessed, rarely changing data (course lists, question banks, leaderboard snapshots) must be cached close to the user
- **Feature flags** — runtime feature toggles for gradual rollouts, A/B tests, and emergency kill switches must be readable with near-zero latency
- **Rate limiting counters** — per-user and per-IP request counters for abuse prevention
- **Agent state snapshots** — Hermes agent execution state that needs to be shared across Worker invocations
- **Short-lived tokens** — email verification tokens, password reset codes, OTP hashes with configurable TTL

These use cases share common characteristics: small values, frequent reads, infrequent writes, and tolerance for eventual consistency.

---

## Problem Statement

The team needed a key-value store that:

- **Is globally distributed** — keys must be readable with low latency from any Cloudflare edge location, not just a single region
- **Integrates natively with Cloudflare Workers** via a binding (no HTTP round-trip)
- **Supports TTL (time-to-live)** — cache entries and tokens must expire automatically
- **Has high read throughput** — session lookups happen on every authenticated request; reads must be sub-millisecond
- **Requires no operational management** — no Redis cluster to provision, patch, or scale
- **Supports large-ish values** — cached AI responses and feature flag objects may be up to several hundred KB

---

## Decision

**We will use Cloudflare Workers KV as the globally distributed key-value store for Padhaku-Core.**

Cloudflare Workers KV is a low-latency, eventually consistent key-value store distributed across Cloudflare's global network. KV is accessible from Workers via a native binding (`c.env.SESSIONS.get(key)`, `c.env.CACHE.put(key, value, { expirationTtl })`) — no outbound HTTP request, no connection management.

KV values are cached at the edge location serving the request, enabling subsequent reads for the same key to be served from in-memory cache with near-zero latency. Writes propagate to all edge locations within approximately 60 seconds (eventual consistency).

Named KV namespaces will be created per concern:

| Namespace | Purpose | TTL Strategy |
|-----------|---------|-------------|
| `SESSIONS` | Authenticated user session tokens | 24h rolling TTL |
| `CACHE` | Cached API responses (courses, questions) | 5–60 min TTL |
| `FEATURE_FLAGS` | Runtime feature toggles | No TTL (manual purge) |
| `RATE_LIMITS` | Per-user/IP request counters | 1 min TTL (sliding window) |
| `TOKENS` | Email verification, OTP, reset codes | 10–30 min TTL |
| `AGENT_STATE` | Hermes agent execution snapshots | 1h TTL |

---

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| **Upstash Redis** | Redis-compatible API, strong consistency option, Workers HTTP API, low latency | HTTP-based (not a native Workers binding); adds an external vendor; Redis-over-HTTP adds ~5–20ms latency; cost scales with operation count |
| **Amazon DynamoDB** | Fully managed, global tables, strong consistency | HTTP-based from Workers; not Workers-native; AWS vendor lock-in; expensive for high-throughput reads; complex IAM setup |
| **Cloudflare D1** | Already in use, SQL queries, relational structure | Designed for structured relational data; not optimised for high-frequency, low-latency key lookups; every session lookup as a SQL query creates unnecessary load |
| **Cloudflare Durable Objects** | Strongly consistent, stateful, Workers-native | Per-object sharding model is complex; designed for coordination/stateful logic, not as a general KV cache; higher cost per operation |
| **In-memory Worker cache** | Zero latency within a single isolate | Not shared across Worker isolates or global edge locations; cache is lost on Worker restart; not suitable for sessions or shared state |

---

## Consequences

### Positive

- **Global read performance** — KV reads are served from the nearest edge location's cache; latency is typically sub-millisecond for cache-hit reads
- **Native Workers binding** — no outbound network calls; KV operations are in-process binding calls within the Worker isolate
- **Automatic TTL management** — `expirationTtl` and `expiration` options handle cache expiry natively; no background cleanup jobs needed
- **Large value support** — KV supports values up to 25MB; serialised JSON objects, feature flag configurations, and cached AI response chunks fit comfortably
- **No operational overhead** — Cloudflare manages replication, consistency propagation, and availability
- **Wrangler integration** — namespaces created via `wrangler kv:namespace create`; secrets and values managed via `wrangler kv:key put`
- **Free tier** — KV free tier includes 100K reads/day and 1K writes/day; sufficient for development and early production

### Negative

- **Eventual consistency** — KV writes propagate globally in ~60 seconds; immediately after a write, reads from distant edge locations may return stale data; not suitable for strongly-consistent counters or transactions
- **Write latency** — KV writes must reach the primary KV storage node; write latency is higher (10–100ms) than read latency
- **Rate limiting precision** — because KV is eventually consistent, using it for precise rate limiting requires careful design (e.g., accepting a small over-count margin)
- **25MB value limit** — KV values are capped at 25MB; very large cached responses must be stored in R2 instead
- **Key listing is slow** — `kv.list()` is not optimised for high-throughput scanning; bulk key enumeration should be avoided in hot paths

### Risks

- **Cache stampede** — if a popular cache key expires, multiple concurrent requests may simultaneously miss the cache and trigger the underlying data source; a cache-aside pattern with jitter on TTL is required
- **Eventual consistency bugs** — developers may inadvertently rely on KV reads being immediately consistent after a write; this must be documented in engineering guidelines
- **Namespace sprawl** — without governance, the number of KV namespaces may proliferate; a namespace registry should be maintained in `wrangler.toml`

---

## Future Impact

- **Sessions** — all authenticated requests will validate session tokens via a KV lookup against the `SESSIONS` namespace before any business logic executes; this is the primary authentication hot path
- **Feature flags** — the Padhaku feature flag system will read from the `FEATURE_FLAGS` namespace; flag values are written by an admin Worker and propagate globally within 60 seconds
- **AI response caching** — Hermes agent outputs (generated questions, notes summaries) will be cached in KV for configurable durations to avoid redundant Gemini API calls
- **Cache invalidation** — a dedicated cache invalidation Worker (triggered by D1 write events via Queues) will purge stale KV entries when source data changes
- **KV is not a replacement for D1** — KV stores derived, ephemeral, or cached data only; all authoritative records remain in D1

---

## References

- [Cloudflare Workers KV Documentation](https://developers.cloudflare.com/kv/)
- [KV Workers Binding API](https://developers.cloudflare.com/kv/api/)
- [KV Wrangler CLI Reference](https://developers.cloudflare.com/kv/reference/kv-commands/)
- [KV Limits and Pricing](https://developers.cloudflare.com/kv/platform/limits/)
- [KV Eventual Consistency Model](https://developers.cloudflare.com/kv/reference/how-kv-works/)
- [Cloudflare Workers KV vs Durable Objects](https://developers.cloudflare.com/kv/reference/kv-vs-durable-objects/)

---

*Related ADRs: [ADR-0001 — Cloudflare Workers](0001-cloudflare-workers.md) · [ADR-0003 — Cloudflare D1](0003-cloudflare-d1.md) · [ADR-0004 — Cloudflare R2](0004-cloudflare-r2.md)*
*[← Back to ADR Index](README.md)*
