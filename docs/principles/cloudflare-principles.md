# Cloudflare Principles — Padhaku-Core

> Padhaku-Core is Cloudflare-native. This is not a vendor preference — it is an architectural commitment. Every infrastructure decision is made within the Cloudflare ecosystem, exploiting its edge network, its developer primitives, and its global distribution to deliver a low-latency, high-availability education platform to students everywhere.

---

## Overview

Padhaku-Core runs entirely on Cloudflare's developer platform. Workers handle compute, D1 handles relational data, KV handles distributed caching and configuration, R2 handles object storage, Pages serves the frontend, and Queues handle background work. There is no traditional backend server, no datacenter, and no managed Kubernetes cluster.

Being Cloudflare-native is a strategic choice that provides global distribution, zero cold-start latency, automatic scaling, and a dramatically simplified operational model. These principles ensure that every engineering decision leverages the platform correctly and avoids the pitfalls of treating Workers like traditional Node.js servers.

---

## Principles

### P1: Edge-First — Compute at the Edge, Not the Datacenter

**Statement**: All request processing must occur at the Cloudflare edge in Workers. No request must be proxied back to a centralised datacenter server for computation. The edge is the application server.

**Rationale**: Cloudflare operates 300+ edge locations globally. A student in Chennai, Nairobi, or São Paulo receives the same sub-50ms response time as a student in London — but only if the compute happens at the edge. Proxying to a datacenter negates the entire performance advantage of the edge architecture and reintroduces the latency, single-point-of-failure, and scaling challenges of traditional hosting.

**In Practice**:
- All API routes are served by Cloudflare Workers — no request is forwarded to an origin server
- Business logic that cannot be computed at the edge (truly stateful, long-running processes) is migrated to Cloudflare Durable Objects, not to a traditional server
- Workers are deployed globally with no region pinning — requests are automatically routed to the nearest edge location
- External API calls (to Gemini AI, third-party integrations) are made directly from the Worker at the edge — not via a proxy server

**Latency Budget Illustration**:
```
Edge request (Cloudflare Workers):
  Student → Nearest PoP → Worker → D1/KV → Worker → Student
  Typical total: 30–80ms

Origin-proxy request (traditional):
  Student → Nearest PoP → Origin datacenter (e.g., us-east-1) → Worker → Student
  Typical total: 200–500ms (for non-local students)
```

**Anti-pattern**:
- Deploying a Node.js Express server on a VPS as the "real" backend and using Cloudflare only as a CDN in front of it
- Using Cloudflare Workers only as a lightweight proxy that forwards all logic to an origin server

---

### P2: Prefer Cloudflare-Native Services

**Statement**: When a Cloudflare product satisfies the technical requirements, it is always preferred over an equivalent third-party service. Third-party services are used only when Cloudflare has no equivalent capability or when the Cloudflare product has a material technical limitation.

**Rationale**: Using Cloudflare-native services eliminates egress costs, reduces latency (data lives at the edge), simplifies access control (bindings vs API keys), and reduces the operational surface area. Every third-party service introduced is a new vendor relationship, a new secret to rotate, a new outage to monitor, and a new API to maintain.

**Preferred Service Map**:

| Need | Cloudflare-Native | ❌ Third-Party Alternative |
|---|---|---|
| Relational data | D1 (SQLite) | PlanetScale, Supabase, RDS |
| Key-value cache | KV | Redis, Upstash |
| Object storage | R2 | AWS S3, GCS |
| Static hosting | Pages | Vercel, Netlify |
| Background jobs | Queues | SQS, RabbitMQ |
| Cron jobs | Workers Cron Triggers | AWS EventBridge |
| Real-time/stateful | Durable Objects | Socket.IO + Redis |
| Rate limiting | Workers Rate Limiting API | external rate-limit services |
| Authentication gateway | Cloudflare Access | Auth0, Okta (for internal tools) |
| Analytics | Workers Analytics Engine | Mixpanel, Amplitude (for product analytics) |

- Exceptions require an ADR documenting the Cloudflare product's limitation and the evaluation of the chosen alternative
- Third-party integrations are wrapped behind the `AIProvider`, `StorageProvider`, or equivalent interface — they are not called directly throughout the codebase

**Anti-pattern**:
- Using AWS S3 for content storage because "we already have an AWS account" when R2 provides equivalent functionality at zero egress cost
- Using Redis for caching when KV satisfies the read-heavy, eventually-consistent caching use case

---

### P3: Zero Egress Cost Design

**Statement**: Data stored in Cloudflare R2 and accessed via Workers must never be read by external services over the public internet if it can be served directly from R2's HTTP API or via a Worker. Architecture must be designed to eliminate unnecessary data egress.

**Rationale**: R2's primary cost advantage over AWS S3 is zero egress fees. This advantage is eliminated if data is pulled from R2 into a Worker and then forwarded to an external service that re-stores it elsewhere. The architecture must preserve this advantage to keep platform operating costs predictable and low.

**In Practice**:
- Course content (PDFs, videos, images) is stored in R2 and served directly via R2's public bucket URL or via a Worker that streams from R2 — not downloaded to a Worker and re-uploaded to another service
- AI content processing pipelines pass R2 object references (URLs or R2 keys) to Gemini for file-based inputs — the model fetches directly, avoiding Worker intermediary transfer where possible
- Student-uploaded content is written directly to R2 via a pre-signed URL — it does not pass through the Worker
- Analytics and log export pipelines write directly to R2 — no copy to a third-party object store

**Cost Model Awareness**:

| Operation | Cost Driver | Cloudflare Pricing |
|---|---|---|
| R2 Write | Class A operation | Per million operations |
| R2 Read | Class B operation | Per million operations |
| R2 Egress to internet | **Zero** | $0.000/GB |
| R2 Egress to Workers | **Zero** | $0.000/GB |
| D1 Read | Per row read | Per million reads |
| KV Read | Per operation | Per million reads |

**Anti-pattern**:
- Downloading an R2 object into Worker memory and re-uploading it to AWS S3 for processing
- Using a third-party CDN in front of R2 content, incurring egress fees on R2-to-CDN transfers

---

### P4: Workers CPU Budget Awareness

**Statement**: All Worker request handlers must complete their CPU computation within the applicable CPU time budget. CPU-intensive operations must be identified, benchmarked, and either optimised or offloaded to background processing.

**Rationale**: Cloudflare Workers enforce CPU time limits that are distinct from wall-clock time (I/O wait does not consume CPU). Exceeding the CPU budget causes the Worker to be terminated mid-request, resulting in a `1101` error for the student. This is a silent, uncatchable failure from the application's perspective.

**CPU Limits Reference**:

| Plan | CPU Time Limit | Wall-Clock Time | Notes |
|---|---|---|---|
| Workers Free | 10ms | 30s | Sufficient for simple API routes |
| Workers Paid | 50ms | 30s | Required for complex business logic |
| Workers with Durable Objects | No sub-request limit | 30s | For stateful, long-running compute |
| Workers Unbound | 30s CPU | 30s | For heavy batch processing |

**In Practice**:
- All AI API calls are async network I/O — they do not consume CPU time and are safe within CPU budgets
- D1 and KV operations are async — they do not consume CPU time during the await
- Operations that *do* consume CPU: JSON parsing of large payloads, cryptographic operations, large array transforms, string processing loops
- Use `performance.now()` in development to measure CPU-intensive code paths
- Heavy batch operations (content indexing, report generation) are dispatched to Cloudflare Queues with Workers Unbound — not performed in request handlers

**CPU Budget Management Pattern**:
```typescript
// Large JSON parsing — benchmark if payload > 100KB
const body = await c.req.json()  // CPU cost: proportional to payload size

// ✅ Offload heavy processing to a Queue consumer Worker
await c.env.PROCESSING_QUEUE.send({ contentId, operation: 'index' })
return c.json({ status: 'queued' }, 202)
// The Queue consumer Worker processes with extended CPU budget
```

**Anti-pattern**:
- Running a `for` loop over 10,000 records inside a request handler
- Performing SHA-256 hashing of large files synchronously in a request handler

---

### P5: KV for Read-Heavy Workloads

**Statement**: Cloudflare KV is the correct storage primitive for data that is read frequently, written infrequently, and where eventual consistency (up to 60 seconds propagation) is acceptable. KV must not be used as a primary database or for data requiring strong consistency.

**Rationale**: KV is globally replicated with reads served from the nearest edge location — making it extremely fast for read-heavy patterns. However, KV is eventually consistent (writes may take up to 60 seconds to propagate globally), has no transactional semantics, and has limits on value size (25MB) and key count. Using it for the wrong workloads causes bugs that are difficult to reproduce and debug.

**Appropriate KV Use Cases in Padhaku-Core**:

| Use Case | Key Pattern | TTL |
|---|---|---|
| Content summary cache | `content:summary:{contentId}` | 3600s (1 hour) |
| Feature flags | `feature:{flagName}` | No TTL (manually invalidated) |
| AI prompt configuration | `ai:prompt:config:{agentName}` | No TTL |
| Session tokens (read cache) | `session:{tokenHash}` | Token expiry duration |
| Rate limit counters | `ratelimit:{ip}:{window}` | Window duration |
| Public course metadata cache | `course:meta:{courseId}` | 900s (15 min) |

**KV Limitations to Respect**:
- Maximum value size: 25MB — do not store large content bodies in KV
- Eventual consistency: Do not use KV for data that must be immediately consistent after a write (e.g., a grade just submitted must be immediately readable)
- List operations are expensive — do not iterate over KV keys in hot request paths
- KV is not a relational store — do not model relational data in KV

**Anti-pattern**:
- Storing a student's full assessment history in a single KV value that grows unboundedly
- Reading a grade from KV immediately after writing it and expecting to see the updated value

---

### P6: D1 for Relational Data

**Statement**: Cloudflare D1 is the correct storage primitive for structured, relational data that requires ACID transactions, foreign key relationships, and SQL query capabilities. D1 is the system of record for all Padhaku-Core domain data.

**Rationale**: D1 is a serverless SQLite database with strong consistency, full SQL support, and automatic replication across Cloudflare's network. It is the correct choice for all data that has relational structure — students, courses, assessments, enrolments, and grades. Using KV or R2 for relational data creates consistency problems and query limitations.

**D1 Schema Conventions**:
- All tables use snake_case naming: `student_assessments`, `course_enrolments`
- All primary keys are UUIDs: `id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16))))`
- All tables include `created_at` and `updated_at` timestamp columns
- Foreign keys are declared and enforced: `PRAGMA foreign_keys = ON`
- Indexes are created for all foreign key columns and common filter columns
- Database migrations are managed via Drizzle ORM — never by hand-written `ALTER TABLE` in production

**D1 Query Best Practices**:
```typescript
// ✅ Always use parameterised queries
const student = await env.DB
  .prepare('SELECT * FROM students WHERE id = ?')
  .bind(studentId)
  .first<StudentRow>()

// ✅ Batch related writes in a transaction
const results = await env.DB.batch([
  env.DB.prepare('INSERT INTO submissions...').bind(...),
  env.DB.prepare('UPDATE student_progress...').bind(...),
])

// ✅ Use D1 read replicas for read-heavy endpoints (if configured)
const courses = await env.DB_READ
  .prepare('SELECT * FROM courses WHERE institution_id = ?')
  .bind(institutionId)
  .all<CourseRow>()
```

**Anti-pattern**:
- Storing relational data as JSON blobs in KV (loses queryability and consistency guarantees)
- Using D1 for time-series data or append-only logs (use Workers Analytics Engine or R2 instead)
- Running unbounded `SELECT *` queries without pagination limits

---

### P7: R2 for Large Objects

**Statement**: Cloudflare R2 is the correct storage primitive for binary content, large files, and immutable objects. R2 must be used for all content that exceeds D1's row size limits or KV's value size limits, and for all media files.

**Rationale**: R2 is an S3-compatible object store with no egress fees. It is purpose-built for large, binary, or immutable objects — course PDFs, lecture videos, images, audio files, and AI-generated reports. Storing large objects in D1 (as BLOBs) or in KV is a misuse of those primitives and will cause performance and cost problems.

**R2 Bucket Structure**:

```
padhaku-content/
├── courses/{courseId}/
│   ├── materials/
│   │   ├── {materialId}.pdf
│   │   └── {materialId}.mp4
│   └── thumbnails/
│       └── {courseId}.webp
├── submissions/{studentId}/{submissionId}/
│   └── {filename}
├── reports/{institutionId}/{reportId}.pdf
└── ai-cache/{agentName}/{cacheKey}.json
```

**R2 Access Patterns**:
- Course content → Public R2 bucket with Cloudflare Cache for CDN acceleration
- Student submissions → Private R2 bucket, accessed via presigned URLs with 15-minute expiry
- AI output cache → Private R2 bucket, accessed only via Worker service binding

**Anti-pattern**:
- Storing a 10MB PDF as a BLOB in a D1 row — this will cause D1 row size limit errors and slow queries
- Serving R2 content by downloading to Worker memory and re-streaming — use R2's HTTP fetch API to stream directly

---

### P8: Pages for Static Hosting

**Statement**: Cloudflare Pages is the correct platform for serving the Padhaku frontend applications (student portal, educator dashboard, admin interface). No traditional static hosting provider is used.

**Rationale**: Cloudflare Pages provides global CDN distribution for static assets, automatic HTTPS, Git-based deployments with preview environments, and direct integration with Workers for server-side rendering or API proxying. It eliminates the need for a separate CDN, a separate hosting service, and a separate CI/CD pipeline for frontend deployments.

**In Practice**:
- Padhaku-Portal (student-facing frontend) is deployed as a Cloudflare Pages project
- Padhaku-Admin (educator/admin dashboard) is a separate Cloudflare Pages project
- Pages Functions are used for any server-side rendering or API proxying needed at the Pages layer — they are Workers under the hood
- Preview deployments are automatically created for every PR — enabling visual QA before merge
- Production deployments from `main` branch are triggered automatically via the Pages Git integration
- Pages projects are connected to the same Cloudflare account as the Workers — bindings (KV, D1) are available to Pages Functions

**Anti-pattern**:
- Deploying the frontend to Vercel or Netlify when Pages provides equivalent functionality within the Cloudflare ecosystem
- Using Pages Functions for heavy business logic — Pages Functions have the same CPU limits as Workers; logic belongs in API Workers

---

### P9: Bindings Over HTTP Calls

**Statement**: When a Worker needs to access another Cloudflare resource (KV, D1, R2, Queue, another Worker), it must use the Cloudflare binding mechanism — not an HTTP API call over the public internet.

**Rationale**: Bindings are direct, in-process connections to Cloudflare resources. They are faster than HTTP calls (no network round-trip overhead), more secure (no public endpoint exposed, no API key required), and simpler to configure. Using HTTP API calls to access resources that have bindings is an anti-pattern that wastes latency and exposes unnecessary attack surface.

**Binding vs HTTP Comparison**:

| Aspect | Binding | HTTP API Call |
|---|---|---|
| Latency | ~0ms additional overhead | ~20–100ms round-trip |
| Authentication | Automatic via Cloudflare | Requires API key management |
| Security | No public endpoint exposed | Public endpoint accessible |
| Configuration | `wrangler.toml` binding | `fetch()` + secret key |
| Type Safety | Full TypeScript types | Manual typing of HTTP response |

```typescript
// ✅ Binding — direct, fast, secure
const value = await c.env.CONTENT_KV.get('content:123')
const row = await c.env.DB.prepare('SELECT...').first()
await c.env.SUBMISSIONS_BUCKET.put(key, file)

// ❌ HTTP API call — slow, insecure, unnecessary
const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/.../kv/...`, {
  headers: { 'Authorization': `Bearer ${c.env.CF_API_TOKEN}` }
})
```

- Service Bindings (Worker-to-Worker calls) are used instead of `fetch()` calls to internal Worker URLs
- Queue producers use the Queue binding — not the Cloudflare API REST endpoint

**Anti-pattern**:
- Using the Cloudflare REST API inside a Worker to access KV or D1 resources that are available as bindings
- Making `fetch()` calls to `*.workers.dev` URLs from within a Worker instead of using Service Bindings

---

### P10: Environment Variables via wrangler.toml

**Statement**: All non-sensitive Worker configuration — environment names, binding names, route patterns, CPU limits, cron schedules — must be declared in `wrangler.toml` using environment-specific sections. Secrets must never appear in `wrangler.toml`.

**Rationale**: `wrangler.toml` is the source of truth for Worker configuration and is version-controlled. It enables reproducible deployments, configuration review in PRs, and clear separation between environments. The temptation to put secrets in `wrangler.toml` `[vars]` must be resisted — `[vars]` values are visible in plaintext in the Cloudflare Dashboard and in the repository.

**wrangler.toml Structure**:
```toml
name = "padhaku-core"
main = "src/index.ts"
compatibility_date = "2025-01-01"
compatibility_flags = ["nodejs_compat"]

# Non-sensitive vars — safe in wrangler.toml
[vars]
ENVIRONMENT = "production"
API_VERSION = "v1"
LOG_LEVEL = "info"

# Bindings — references only, not values
[[kv_namespaces]]
binding = "CONTENT_KV"
id = "abc123def456..."  # KV namespace ID — not a secret

[[d1_databases]]
binding = "DB"
database_name = "padhaku-prod"
database_id = "xyz789..."  # D1 database ID — not a secret

[[r2_buckets]]
binding = "CONTENT_BUCKET"
bucket_name = "padhaku-content"

# Secrets are set via: wrangler secret put GEMINI_API_KEY
# They are NEVER in wrangler.toml

[env.staging]
name = "padhaku-core-staging"
[env.staging.vars]
ENVIRONMENT = "staging"
LOG_LEVEL = "debug"

[env.development]
name = "padhaku-core-dev"
[env.development.vars]
ENVIRONMENT = "development"
LOG_LEVEL = "debug"
```

**Anti-pattern**:
```toml
# ❌ Secret in wrangler.toml — visible in dashboard and git history
[vars]
GEMINI_API_KEY = "AIzaSy..."
JWT_SECRET = "super-secret-key"
```

---

## Cloudflare Service Selection Decision Tree

```mermaid
graph TD
    A[Need to store data?] --> B{Data type?}
    B -->|Relational / structured| C[D1 — SQLite]
    B -->|Key-value / config / cache| D{Consistency needed?}
    D -->|Strong consistency| C
    D -->|Eventual OK| E[KV]
    B -->|Binary / large file| F[R2]
    B -->|Time-series / analytics| G[Workers Analytics Engine]

    H[Need to compute?] --> I{Duration?}
    I -->|< 50ms CPU| J[Cloudflare Worker]
    I -->|Stateful / long-running| K[Durable Object]
    I -->|Background / async| L[Cloudflare Queue + Worker]
    I -->|Scheduled| M[Workers Cron Trigger]

    N[Need to serve frontend?] --> O[Cloudflare Pages]
```

---

## Enforcement

| Mechanism | Scope | Tooling |
|---|---|---|
| **wrangler validate** | `wrangler.toml` correctness | CI Pipeline |
| **detect-secrets** | No secrets in `wrangler.toml` | Pre-commit hook + CI |
| **CPU benchmark tests** | Worker CPU budget compliance | Vitest performance tests |
| **Binding type check** | Worker bindings fully typed | `tsc --noEmit` in CI |
| **Architecture review** | Service selection decisions | Engineering Lead review |
| **Cost monitoring** | D1 reads, KV ops, R2 ops tracked | Cloudflare Dashboard alerts |

---

## Related Documents

- [Architecture Principles](./architecture-principles.md)
- [Engineering Principles](./engineering-principles.md)
- [Security Principles](./security-principles.md)
- [System Architecture Overview](../architecture/system-overview.md)
- [Cloudflare Workers Configuration](../infrastructure/workers-config.md)
- [Database Schema](../architecture/database-schema.md)
- [Storage Architecture](../architecture/storage.md)
- [Deployment Guide](../contributing/deployment.md)
