# Enterprise Storage & Digital Asset Management Architecture — Padhaku-Core

This document details the Cloudflare R2 object storage integration, cryptographic SHA-256 deduplication, presigned download tokens, and asset management mechanisms powering **Padhaku-Core**.

---

## 1. Overview

Padhaku-Core provides a **unified, edge-native Digital Asset Management (DAM) system** powering all educational platforms (Padhaku Portal, Padhaku Juniors, Exam Portals, Mobile Apps, AI Agents).

The storage system utilizes **Cloudflare R2 Bucket bindings** (`c.env.BUCKET`) for zero-egress physical file storage, paired with **Cloudflare D1 database metadata tracking** (`storage_assets` table) for access permissions, MIME verification, SHA-256 checksum deduplication, and signed download token authorizations.

```
                           ┌───────────────────────────┐
                           │    Client HTTP Request    │
                           └─────────────┬─────────────┘
                                         │
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                            Storage Router (/v1/storage/*)                            │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  POST /storage/upload                POST /storage/upload-multiple                   │
│  GET /storage/:id                    DELETE /storage/:id                             │
│  GET /storage/signed-url/:id         GET /storage/public/:id                         │
│  POST /storage/move                  POST /storage/copy                              │
└────────────────────────────────────────┬─────────────────────────────────────────────┘
                                         │
                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                            Storage & DAM Business Service                            │
│  - File MIME & Extension Validation (PDF, Images, Office Docs, ZIP, Markdown)        │
│  - File Size Limit Enforcement (Max 50MB per upload)                                 │
│  - Web Crypto SHA-256 Hash Checksum Calculation & Deduplication                      │
│  - Expirable Presigned Token Generation for Private Assets                           │
└──────────────────┬───────────────────────────────────────────┬───────────────────────┘
                   │                                           │
                   ▼                                           ▼
┌──────────────────────────────────────┐    ┌──────────────────────────────────────────┐
│      Cloudflare D1 Metadata DB       │    │       Cloudflare R2 Bucket Store         │
│  - storage_assets                    │    │   c.env.BUCKET.put() / get() / delete()   │
│  - storage_signed_tokens             │    │   High-performance zero-egress streaming │
└──────────────────────────────────────┘    └──────────────────────────────────────────┘
```

---

## 2. Supported File Formats & Validation Rules

| Extension | MIME Type | Allowed Category | Max Size Cap |
|---|---|---|---|
| `.pdf` | `application/pdf` | Documents | 50 MB |
| `.png` | `image/png` | Images | 15 MB |
| `.jpg`, `.jpeg` | `image/jpeg` | Images | 15 MB |
| `.svg` | `image/svg+xml` | Vector Graphics | 5 MB |
| `.docx` | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` | Office Documents | 30 MB |
| `.pptx` | `application/vnd.openxmlformats-officedocument.presentationml.presentation` | Office Slides | 50 MB |
| `.xlsx` | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` | Office Spreadsheets | 20 MB |
| `.zip` | `application/zip` | Compressed Archives | 50 MB |
| `.txt` | `text/plain` | Text | 10 MB |
| `.md` | `text/markdown` | Markdown | 10 MB |

---

## 3. Cryptographic Deduplication

Before writing physical objects to R2, the storage service calculates a 256-bit Web Crypto SHA-256 hash string (`checksum`). If an asset record with matching checksum already exists in D1, the service reuses the existing metadata record to avoid duplicate storage costs.

---

## 4. API Endpoints Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/v1/storage/upload` | Bearer JWT | Uploads a single file (multipart form), calculates SHA-256, stores in R2 & D1 |
| `POST` | `/v1/storage/upload-multiple` | Bearer JWT | Batch uploads multiple files concurrently |
| `GET` | `/v1/storage/:id` | Bearer JWT | Retrieves asset metadata by ID |
| `DELETE` | `/v1/storage/:id` | Bearer JWT | Soft/hard deletes asset from D1 and R2 object storage |
| `GET` | `/v1/storage/signed-url/:id` | Bearer JWT | Generates expirable presigned download URL for private asset |
| `GET` | `/v1/storage/public/:id` | Public / Token | Directly streams file contents from R2 with HTTP cache headers |
| `POST` | `/v1/storage/move` | Bearer JWT | Relocates an R2 object key to a new path & updates metadata |
| `POST` | `/v1/storage/copy` | Bearer JWT | Duplicates an R2 object to a new path & registers metadata |
