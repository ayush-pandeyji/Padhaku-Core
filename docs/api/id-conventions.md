# API Identifier Conventions Specifications

This document defines the prefix-bound Universally Unique Lexicographically Sortable Identifier (ULID) structures for the Padhaku Ecosystem databases and API contracts.

---

## 1. Overview
Standardizing entity IDs prevents confusion across databases, logs, and client apps. We use prefixed ULIDs which offer chronological sorting capabilities while remaining globally unique.

## 2. Purpose
To specify entity prefix values, character encodings, and validation rules for IDs.

## 3. Scope
Applies to all database schemas and API request/response fields in Padhaku-Core.

---

## 4. ID Structure & Prefix Map

All identifiers follow the pattern: `[prefix]_[ulid]`
*   **ULID**: 26-character, base32 string (lexicographically sortable).
*   **Prefix**: 2 to 4 character lowercase identifier.

### Prefix Registry

| Entity Type | Prefix | Format Example | Description |
| :--- | :--- | :--- | :--- |
| **User** | `usr` | `usr_01HGP281W4X3D19Z8R2E4T6Y7A` | Student/Faculty profile record. |
| **Quiz** | `q` | `q_01HGP281W4X3D19Z8R2E4T6Y7B` | Quiz resource identifier. |
| **Assignment**| `asg` | `asg_01HGP281W4X3D19Z8R2E4T6Y7C`| Coursework task identifier. |
| **Notes** | `nts` | `nts_01HGP281W4X3D19Z8R2E4T6Y7D`| Notes summaries collection. |
| **DPP** | `dpp` | `dpp_01HGP281W4X3D19Z8R2E4T6Y7E`| Daily practice problems sheet. |
| **News** | `nws` | `nws_01HGP281W4X3D19Z8R2E4T6Y7F`| Current affairs item. |
| **Magazine** | `mag` | `mag_01HGP281W4X3D19Z8R2E4T6Y7G`| Monthly aggregated journal. |
| **Webhook** | `wh` | `wh_01HGP281W4X3D19Z8R2E4T6Y7H` | Outbound webhook receiver record.|

---

## 5. Lexicographical Sorting Benefits
ULIDs contain a 48-bit timestamp prefix. This ensures that:
*   Entities sorted alphabetically by ID are ordered chronologically.
*   Database reads can retrieve recent records quickly without creating indexing columns on `created_at` fields.

---

## 6. Examples

### Validation Verification Regex
To validate that an incoming request parameters contains a valid user ID:
*   **Pattern**: `^usr_[0-9A-HJKMNP-TV-Z]{26}$`
*   **Result**: Validates correct user format (character limits, uppercase base32 alphabet constraints).

---

## 7. Related Documents
*   [docs/api/request-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/request-format.md): Body constraints.
*   [docs/api/pagination.md](file:///a:/GitHub/Padhaku-Core/docs/api/pagination.md): Cursor navigation parameters.
