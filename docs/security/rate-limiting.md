# Rate Limiting Strategy — Padhaku-Core Security

This document outlines the rate limiting architecture and mitigation policies designed to protect Padhaku-Core API endpoints from abuse, credential stuffing, scraping, and Denial of Service (DoS) events.

---

## Architectural Layout

Rate limiting is applied at two layers:
1. **Cloudflare WAF (Web Application Firewall)**: Global rate limit gates executing at the CDN edge before requests reach Worker execution instances.
2. **Application Middleware (KV-Based)**: Fine-grained, role-scoped, and endpoint-specific rate limit counters managed inside Hono.

```
                  ┌───────────────────────┐
                  │    Incoming Request   │
                  └───────────────────────┘
                              │
                              ▼ (Edge block)
                  ┌───────────────────────┐
                  │    Cloudflare WAF     │
                  └───────────────────────┘
                              │
                              ▼ (Token check)
                  ┌───────────────────────┐
                  │ Rate Limit Middleware │
                  │  (Sliding Window KV)  │
                  └───────────────────────┘
                              │
                              ▼ (Authorized execution)
                  ┌───────────────────────┐
                  │    Route Handlers     │
                  └───────────────────────┘
```

---

## Rate Limiting Tiers

Default rate limits are scoped to the authenticated user ID (or client IP address for unauthenticated requests):

| Tier | Scoped Audience | Rate Limit | Purpose |
|------|-----------------|------------|---------|
| **Public** | Unauthenticated visitors | 10 requests / minute | Prevents API scanning and open endpoint abuse |
| **Authenticated** | Standard students/teachers | 100 requests / minute | Standard user interaction buffer |
| **Premium** | Premium/Institutional tier | 1,000 requests / minute | High-throughput classroom exercises |
| **Service** | Internal agents & CLI scripts | 10,000 requests / minute | Inter-service pipeline integration |

---

## Endpoint-Specific Overrides

Certain compute-heavy endpoints (e.g., LLM generation requests) are throttled to prevent resource exhaustion:

- **AI Generation (`/v1/content/generate`)**:
  - Limit: **5 requests / minute** per user.
  - Rationale: High API cost and long processing duration (Gemini API latency).
- **Authentication Routes (`/v1/auth/login`, `/v1/auth/refresh`)**:
  - Limit: **5 requests / minute** per IP address.
  - Rationale: Mitigates brute-force and credential-stuffing attacks.

---

## Implementation: Sliding Window Counter

Rate limits are implemented in Hono middleware using a **Sliding Window Counter** stored in Cloudflare KV.

- **Storage Key**: `rate:{user_id_or_ip}:{endpoint_group}:{window_timestamp}`
- **Algorithm**:
  1. Determine current 1-minute window key and count.
  2. Query KV for request logs in the current window and previous window.
  3. Calculate estimated requests using a weighted average.
  4. If estimated request count exceeds limit, return `429 Too Many Requests`.
  5. Increment key count and extend KV TTL to 120 seconds.

---

## Standard Rate Limit Headers

Every response processed by the rate limiting middleware returns standardized headers:

- `X-RateLimit-Limit`: Maximum requests allowed in the window.
- `X-RateLimit-Remaining`: Remaining request quota in the current window.
- `X-RateLimit-Reset`: Unix timestamp representing when the rate limit quota resets.
- `Retry-After`: (Only returned on 429 errors) Time in seconds the client must wait before retrying.
