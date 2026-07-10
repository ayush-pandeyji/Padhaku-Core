# API Pagination, Filtering, and Sorting Specifications

This document defines the query parameters, cursor-based pagination formats, list sorting operators, and data filtering schemas for Padhaku-Core API endpoints.

---

## 1. Overview
Endpoints that return lists of objects (e.g. quizzes, assignments) must support pagination, sorting, and filtering to limit transfer payloads and optimize database query performance.

## 2. Purpose
To standardize query parameters, prevent client integration deviations, and protect database engines from resource depletion.

## 3. Scope
Applies to all list (`GET`) endpoints in the Padhaku Ecosystem.

---

## 4. Query Specifications

### 4.1 Pagination Models
We support two pagination strategies:

#### Cursor-Based Pagination (Recommended)
Used for high-frequency, dynamic feeds (e.g. current affairs, notifications). It avoids duplicate items when new data is inserted.
*   `limit`: Integer. Number of records to return. Default `20`, Max `100`.
*   `starting_after`: String. Cursor identifier (ULID) pointing to the last item from the previous page.

#### Offset-Based Pagination
Used for static database collections (e.g. tag taxonomies, university branch lists).
*   `limit`: Integer. Number of records to return. Default `20`, Max `100`.
*   `offset`: Integer. Offset index (e.g. `40`).

---

### 4.2 Filtering Syntax
*   Filters use standard query keys (e.g. `subject=Math`).
*   **Logical Operators**:
    *   `eq`: Equals (default, e.g. `status=PUBLISHED`).
    *   `in`: Value is within array (e.g. `difficulty[in]=EASY,MEDIUM`).

---

### 4.3 Sorting Syntax
*   Parameter: `sort_by=field:order`
*   Allowed Orders: `asc` (ascending), `desc` (descending).
*   Multiple sorts are separated by commas (e.g. `sort_by=created_at:desc,title:asc`).

---

## 5. Examples

### Cursor-Based Paginated Request
*   **Request URL**:
    ```
    GET /v1/quizzes?limit=3&sort_by=created_at:desc&difficulty[in]=EASY,MEDIUM
    ```
*   **Response Payload**:
    ```json
    {
      "success": true,
      "data": [
        { "id": "q_01HGP281W1", "title": "Ohm's Law Intro" },
        { "id": "q_01HGP281W2", "title": "RLC Circuits Intro" },
        { "id": "q_01HGP281W3", "title": "KCL & KVL Basics" }
      ],
      "error": null,
      "meta": {
        "timestamp": "2026-07-10T14:20:00Z",
        "has_more": true,
        "next_cursor": "q_01HGP281W3"
      }
    }
    ```

---

## 6. Best Practices & Design Considerations
*   **Cursor Encoding**: Cursors must use raw ULID keys. Avoid base64 encodings to simplify client integrations.
*   **Index Alignment**: Only allow filtering and sorting on fields that are indexed in Cloudflare D1 tables (e.g. `created_at`, `status`, `subject`).

---

## 7. Related Documents
*   [docs/api/response-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/response-format.md): Response metadata formats.
*   [docs/api/id-conventions.md](file:///a:/GitHub/Padhaku-Core/docs/api/id-conventions.md): Identifier patterns.
