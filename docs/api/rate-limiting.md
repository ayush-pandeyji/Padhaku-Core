# API Rate Limiting Specifications

This document defines the Cloudflare Edge Rate Limiting rules, endpoint categories, token-bucket parameters, and response headers for the Padhaku Ecosystem.

---

## 1. Overview
Rate limiting prevents API abuse, protects database pools from denial-of-service (DoS) attacks, and allocates fair-use budgets to all clients.

## 2. Purpose
To specify standard rate bounds per endpoint category and configure rate limit headers returned to clients.

## 3. Scope
Applied to all HTTP routes entering Padhaku-Core Workers.

---

## 4. Rate Limiting Categories

We group endpoints into four rate limiting profiles:

| Category | Description | Limit | Period | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | Login, Token Refresh | 10 requests | 1 minute | Block (429) |
| **Write** | Create Quiz, Save Notes | 30 requests | 1 minute | Block (429) |
| **Read** | Fetch Feeds, Search | 120 requests | 1 minute | Rate Limit |
| **AI Agents** | Prompts triggers | 500 requests | 1 hour | Queue / Delay |

---

## 5. Rate Limit Response Headers

When rate limits are monitored, HTTP responses contain standard headers:

*   `X-RateLimit-Limit`: Maximum requests permitted per period.
*   `X-RateLimit-Remaining`: Remaining request budget in the active window.
*   `X-RateLimit-Reset`: Unix timestamp indicating when the budget resets.
*   `Retry-After`: Seconds to wait before making subsequent requests (only returned on `429 Too Many Requests` responses).

---

## 6. Examples

### Rate Limited Client Headers (HTTP 429)
When a user exceeds their read request quota, the Cloudflare Worker intercepts the request and returns:
```
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Retry-After: 45
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1783648845

{
  "success": false,
  "data": null,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please wait before retrying.",
    "details": []
  },
  "meta": {
    "timestamp": "2026-07-10T14:20:00Z",
    "correlation_id": "req-b472851a-7b2c"
  }
}
```

---

## 7. Best Practices & Design Considerations
*   **Edge Validation**: Configure rate limits directly at the Cloudflare Edge (using Cloudflare Rate Limiting Rules) rather than running tracking logic inside Hono Worker code. This prevents billing costs from invalid requests.
*   **IP & User-ID Dual Tracking**: Track rate budgets based on authenticated user IDs (`sub` claim in JWT). For unauthenticated routes (e.g. Auth endpoints), track by client IP address.

---

## 8. Related Documents
*   [docs/api/error-handling.md](file:///a:/GitHub/Padhaku-Core/docs/api/error-handling.md): Error status codes.
*   [docs/api/architecture.md](file:///a:/GitHub/Padhaku-Core/docs/api/architecture.md): Cloudflare edge deployment.
