# Cloudflare Edge API Architecture

This document defines the edge execution models, storage allocations, caching parameters, and deployment boundaries of Padhaku-Core API architecture.

---

## 1. Overview
The Padhaku API is built entirely on the Cloudflare developer stack. By deploying code to edge datacenters close to users, we guarantee low latency and scaling without the overhead of physical servers.

## 2. Purpose
To specify developer guidelines for Cloudflare Workers (Hono framework), Cloudflare D1 (SQL database), Cloudflare R2 (Object Storage), and Cloudflare KV (key-value cache).

## 3. Scope
Governs all backend routing and storage operations in the Padhaku Ecosystem.

---

## 4. Architecture & Stack Allocations

```
                     ┌───────────────────────────┐
                     │    Cloudflare Workers     │
                     │  (Hono Router & Edge compute)
                     └──────┬──────┬──────┬──────┘
                            │      │      │
           ┌────────────────┘      │      └────────────────┐
           ▼                       ▼                       ▼
 ┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
 │  Cloudflare D1   │    │  Cloudflare R2   │    │  Cloudflare KV   │
 │   (D1 SQL DB)    │    │ (Object Storage) │    │ (Key-Value Cache)│
 └──────────────────┘    └──────────────────┘    └──────────────────┘
```

### 4.1 Cloudflare Workers (Hono Framework)
*   **Responsibilities**: Hono URL routing, JWT token parsing, input schema validation, request correlation tracing, and orchestrating downstream storage writes.
*   **Behavior**: Executes statelessly across Cloudflare's global edge network.

### 4.2 Cloudflare D1 (SQL Database)
*   **Responsibilities**: Transactional data storage for users, quizzes, assignments, and tags.
*   **Behavior**: High-performance SQLite-compatible engine with edge read replication.

### 4.3 Cloudflare R2 (Object Storage)
*   **Responsibilities**: Storing textbook source files, generated student notes (PDFs), images, and backup exports.
*   **Behavior**: AWS S3-compatible, egress-free object storage.

### 4.4 Cloudflare KV (Key-Value Cache)
*   **Responsibilities**: Caching search indexes, active user sessions, token buckets, and university white-label configurations.
*   **Behavior**: Globally replicated key-value storage with high read throughput.

---

## 5. Scalability & Security Best Practices

### Scalability
1.  **D1 Write Pooling**: Limit concurrent SQL writes by using queue workers (Cloudflare Queues) to prevent transaction locks.
2.  **KV-First Reads**: Route metadata requests through KV caches. Database reads are only executed on KV cache misses, protecting D1 from traffic spikes.

### Security
1.  **Strict CORS Rules**: Restrict API access to approved domains (`*.padhaku.com`) using Cloudflare Workers headers.
2.  **R2 Signed URLs**: Never expose private R2 storage paths directly. Force client applications to retrieve temporary, signed upload/download URLs.

---

## 6. Examples

### Typical Worker Routing Architecture (Conceptual Structure)
```
/v1
 ├── /users           --> Maps to Cloudflare D1 User Table
 ├── /quizzes         --> Read from KV Cache, fallback to D1 SQL
 ├── /assets/upload   --> Generates R2 Presigned Upload URL
 ├── /settings        --> Cached on KV for instant edge retrieval
```

---

## 7. Future Improvements
*   **D1 Read-Replicas**: Automatically route read queries to local edge read-replicas, keeping latency under 15ms.
*   **Workers AI Integration**: Embed smaller model instances (e.g., Llama-3-8B) directly into Workers at the edge for basic text summarization.

---

## 8. Related Documents
*   [docs/api/README.md](file:///a:/GitHub/Padhaku-Core/docs/api/README.md): API Root portal.
*   [docs/api/authentication.md](file:///a:/GitHub/Padhaku-Core/docs/api/authentication.md): Authentication specifications.
