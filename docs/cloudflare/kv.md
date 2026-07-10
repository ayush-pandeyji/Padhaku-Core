# Cloudflare KV — Padhaku-Core

![KV](https://img.shields.io/badge/Service-Cloudflare_KV-F38020?style=flat-square&logo=cloudflare)
![Consistency](https://img.shields.io/badge/Consistency-Eventual-orange?style=flat-square)
![Type](https://img.shields.io/badge/Type-Key--Value_Store-6366F1?style=flat-square)

## Overview

Cloudflare Workers KV is a globally distributed key-value store used by Padhaku-Core for high-frequency, low-latency read operations where eventual consistency is acceptable. KV is the ideal layer for session tokens, feature flags, cached database query results, rate-limit counters, and computed analytics snapshots.

KV uses an edge-caching model: writes propagate to all Cloudflare PoPs within 60 seconds, but reads are served instantly from the nearest PoP. This makes KV exceptionally fast for reads (sub-millisecond) but unsuitable for data requiring strong read-after-write consistency.

---

## KV Namespace Naming Conventions

KV namespaces use `SCREAMING_SNAKE_CASE` with the `PADHAKU_` prefix, matching the convention for environment binding names:

```
PADHAKU_{PURPOSE}[_{ENVIRONMENT}]
```

| Namespace Name | Binding Name | Purpose |
|---|---|---|
| `PADHAKU_SESSIONS` | `SESSIONS` | JWT session tokens and refresh tokens |
| `PADHAKU_CACHE` | `CACHE` | D1 query result caching |
| `PADHAKU_FLAGS` | `FLAGS` | Feature flag values |
| `PADHAKU_RATE_LIMITS` | `RATE_LIMITS` | Per-user/IP rate limit counters |
| `PADHAKU_AI_CONTEXT` | `AI_CONTEXT` | Short-lived AI conversation context |

---

## KV Platform Limits

| Metric | Free Tier | Workers Paid |
|---|---|---|
| Storage | 1 GB total | Unlimited ($0.50/GB-month) |
| Reads per day | 100,000 | Unlimited ($0.50/million) |
| Writes per day | 1,000 | Unlimited ($5/million) |
| Deletes per day | 1,000 | Unlimited ($5/million) |
| Lists per day | 1,000 | Unlimited ($5/million) |
| Max value size | 25 MB | 25 MB |
| Max key size | 512 bytes | 512 bytes |
| Write propagation latency | Up to 60 seconds | Up to 60 seconds |

> [!WARNING]
> KV write operations are significantly more expensive per operation than reads (10× ratio). Design caching strategies to maximize cache-hit rates and minimize write frequency. For rate-limit counters that increment on every request, consider using Durable Objects instead if strong consistency is needed.

---

## Binding Configuration

```toml
# wrangler.toml
[[kv_namespaces]]
binding = "SESSIONS"
id      = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

[[kv_namespaces]]
binding = "CACHE"
id      = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

[[kv_namespaces]]
binding = "FLAGS"
id      = "cccccccccccccccccccccccccccccccc"

[[kv_namespaces]]
binding = "RATE_LIMITS"
id      = "dddddddddddddddddddddddddddddddd"

# For local development, preview IDs are separate
[[kv_namespaces]]
binding    = "SESSIONS"
id         = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
preview_id = "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"
```

---

## TypeScript Usage Patterns

### Session Management

```typescript
// Store a session token with 24-hour TTL
await c.env.SESSIONS.put(
  `session:${sessionId}`,
  JSON.stringify({ userId, roles, createdAt }),
  { expirationTtl: 86400 } // seconds
);

// Retrieve a session
const raw = await c.env.SESSIONS.get(`session:${sessionId}`);
const session = raw ? JSON.parse(raw) : null;

// Invalidate on logout
await c.env.SESSIONS.delete(`session:${sessionId}`);
```

### Feature Flags

```typescript
// Read a feature flag (boolean stored as string)
const flag = await c.env.FLAGS.get('feature:ai-tutor-v2');
const isEnabled = flag === 'true';
```

### D1 Query Result Caching

```typescript
// Cache-aside pattern for course catalog
const cacheKey = `cache:courses:catalog:v1`;
const cached = await c.env.CACHE.get(cacheKey, { type: 'json' });

if (cached) return c.json(cached);

const courses = await c.env.DB.prepare('SELECT * FROM courses WHERE published = 1').all();
await c.env.CACHE.put(cacheKey, JSON.stringify(courses.results), {
  expirationTtl: 3600, // 1 hour TTL
});

return c.json(courses.results);
```

---

## TTL Management Strategy

| Data Type | Recommended TTL | Rationale |
|---|---|---|
| Session tokens | 86400s (24h) | Standard auth session window |
| Refresh tokens | 2592000s (30d) | Long-lived auth refresh |
| AI conversation context | 1800s (30m) | Idle conversation cleanup |
| Course catalog cache | 3600s (1h) | Content changes are infrequent |
| Feature flags | 300s (5m) | Allow fast flag rollout/rollback |
| Rate limit counters | 60s (1m) | Rolling window per minute |

---

## Consistency Considerations

KV uses **eventual consistency** — a write may not be visible to all edge nodes within the same request lifecycle. This creates specific constraints:

> [!IMPORTANT]
> **Never** use KV for data where strong consistency is required. Examples of unsafe usage include:
> - Inventory or quota management (use D1 with transactions)
> - Payment state (use D1 with ACID guarantees)
> - Distributed locks (use Durable Objects)
> - Counters where accuracy is critical (use Durable Objects)

---

## When NOT to Use KV

| Scenario | Reason | Alternative |
|---|---|---|
| Financial transactions | Eventual consistency is unsafe | D1 with transactions |
| Relational queries / JOINs | KV has no query capabilities | D1 |
| Strong read-after-write | KV writes may not be immediately visible | D1 or Durable Objects |
| Large binary objects (>25MB) | Exceeds KV value size limit | R2 |
| Ordered/sorted data | KV has no ordering guarantees | D1 |

---

## Related Documents

- [D1 Database Guide](./d1.md)
- [Bindings Reference](./bindings.md)
- [Cost Optimization](./cost-optimization.md)
- [Platform Limits](./platform-limits.md)

---

## References

- [Cloudflare KV Documentation](https://developers.cloudflare.com/kv/)
- [KV Limits](https://developers.cloudflare.com/kv/platform/limits/)
- [KV Pricing](https://developers.cloudflare.com/kv/platform/pricing/)
- [KV API Reference](https://developers.cloudflare.com/kv/api/)
