# API Request Format Specifications

This document defines the HTTP headers, payload constraints, date formatting rules, and validation checks required for Padhaku Ecosystem incoming requests.

---

## 1. Overview
Standardizing the request format ensures that the API gateway can easily parse, validate, and track incoming operations before routing them to database engines.

## 2. Purpose
To specify standard HTTP headers, define date/time formats, and outline input validation parameters.

## 3. Scope
Governs all requests processed by Padhaku-Core Hono Workers.

---

## 4. Standard Request Headers

Every request targeting secure Padhaku-Core API endpoints must include the following headers:

*   **`Content-Type: application/json`**: Required for all `POST`, `PUT`, and `PATCH` requests.
*   **`Authorization: Bearer <JWT_Token>`**: Required for all authenticated routes.
*   **`X-API-Key: <Secret_Key>`**: Used by administrative scripts and AI Agents instead of JWT.
*   **`X-Correlation-ID: req-<UUIDv4>`**: Tracing identifier injected by client routers to trace requests across workers and databases.

---

## 5. Input Data Standards

### 5.1 Date & Time Formats
*   All datetime fields must be transmitted in **ISO 8601 UTC format**: `YYYY-MM-DDTHH:mm:ssZ` (e.g. `2026-07-10T14:20:00Z`).
*   Dates without times (e.g., birth dates or exam dates) use `YYYY-MM-DD`.

### 5.2 Character Encodings
*   Request payloads must use `UTF-8` encoding.
*   Math equations must be double-escaped inside JSON values (e.g. `\\pi`) to prevent parser crashes.

---

## 6. Input Validation Gates
Before a Cloudflare Worker queries the database:
1.  **Header Check**: Block requests missing `X-Correlation-ID` or invalid `Content-Type`.
2.  **Schema Check**: Evaluate the request body against Hono validation libraries (e.g., Zod) matching target schemas.
3.  **Sanitization**: Strip HTML tag tags and escape dangerous characters.

---

## 7. Examples

### Standard POST Request
```
POST /v1/quizzes HTTP/1.1
Host: api.padhaku.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJSUzI1Ni...
X-Correlation-ID: req-01HGP281W4

{
  "subject": "Electrical Engineering",
  "chapter": "AC Circuits",
  "topic": "Resonance",
  "difficulty": "HARD",
  "count": 5
}
```

---

## 8. Related Documents
*   [docs/api/response-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/response-format.md): Response payload shapes.
*   [docs/api/id-conventions.md](file:///a:/GitHub/Padhaku-Core/docs/api/id-conventions.md): Identifier rules.
