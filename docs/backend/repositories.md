# Repository Layer Design — Padhaku-Core Backend

This document details the design patterns, coding guidelines, and TypeScript structures for the Repository Layer in the Padhaku-Core backend.

---

## Responsibility & Boundaries

The Repository Layer acts as a boundary between the business logic (Service Layer) and the underlying data stores (Cloudflare D1, R2, KV).

```
┌──────────────────────────────────────┐
│            Service Layer             │
│    (Executes business logic rules)   │
└──────────────────────────────────────┘
                   │
                   ▼ (Queries interface)
┌──────────────────────────────────────┐
│           Repository Layer           │
│   (Translates domain to SQL/KV/S3)   │
└──────────────────────────────────────┘
    │              │               │
    ▼              ▼               ▼
┌──────┐       ┌──────┐        ┌──────┐
│  D1  │       │  KV  │        │  R2  │
└──────┘       └──────┘        └──────┘
```

- **No HTTP Knowledge**: Repositories must never reference the Hono context, HTTP request headers, or client cookies.
- **No Business Logic**: They should not perform calculations, content validations, or role-based auth checks.
- **Strict Typing**: All queries and return signatures must be explicitly typed using interfaces.

---

## Implementation Guidelines

### 1. Database Repository (D1)
D1 repositories execute SQL statements via D1 bindings. They return typed objects or arrays of records.

```typescript
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(user: CreateUserDto): Promise<User>;
  update(id: string, user: UpdateUserDto): Promise<User>;
}
```

- **Query Param Binding**: Always bind variables using SQL place holders (e.g., `?`) to prevent SQL injection vulnerabilities. Never interpolate parameters directly into the query string.
- **Statement Prepping**: Keep SQL queries structured and pre-compiled using Wrangler D1 API methods.

### 2. Cache & Key-Value Repository (KV)
KV repositories encapsulate read/write interactions with Cloudflare KV namespaces, enforcing key naming conventions and serialization policies.

```typescript
export interface ISessionRepository {
  get(sessionId: string): Promise<UserSession | null>;
  set(sessionId: string, session: UserSession, ttlSeconds: number): Promise<void>;
  delete(sessionId: string): Promise<void>;
}
```

- **Serialization**: JSON objects must be serialized to string format on write and parsed back to typed objects on read.
- **Namespace Injection**: Inject the KV binding (e.g., `env.PADHAKU_SESSIONS`) through the constructor or factory function.

### 3. Object Storage Repository (R2)
R2 repositories manage binary file uploads, asset metadata cataloging, and pre-signed URL generation for large documents.

```typescript
export interface IAssetRepository {
  upload(key: string, data: ReadableStream | ArrayBuffer, contentType: string): Promise<void>;
  download(key: string): Promise<R2ObjectBody | null>;
  getPresignedUrl(key: string, expirySeconds: number): Promise<string>;
}
```

---

## Error Handling

Repositories must catch storage-specific errors (D1 Query Errors, KV timeouts, R2 connection issues) and translate them into domain-appropriate errors, preventing SQL or infrastructure details from leaking into outer layers.

- Use a `Result<T, E>` return type pattern or raise typed database exception classes.
- Log exact database errors internally with full contextual logging while returning clean messages to services.
