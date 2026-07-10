# Magazine Agent Technical Specification

This document defines the formal technical specification for the **Magazine Agent** in Padhaku-Core.

---

## 1. Inputs
The agent processes compile requests via API payloads or message queues.

### Ingestion Request Schema
```json
{
  "request_id": "uuid-v4",
  "issue_month": "YYYY-MM",
  "editorial_notes": "HTML or Markdown string of editorial commentary",
  "custom_sections": [
    {
      "section_name": "International Relations",
      "description": "Developments in global politics.",
      "article_ids": ["article-uuid-1", "article-uuid-2"]
    }
  ]
}
```

---

## 2. Outputs
The agent emits a compiled magazine schema record and uploads the PDF.

### Database Record Schema
Conforms to `schemas/current-affairs/magazine.schema.md`.
```json
{
  "metadata": {
    "id": "m95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
    "platform": "padhaku-portal",
    "created_at": "2026-07-10T14:00:00Z",
    "version": 1,
    "status": "DRAFT"
  },
  "title": "Padhaku Current Affairs Digest - June 2026",
  "issue_month": "2026-06",
  "editorial_commentary": "June 2026 was marked by...",
  "sections": [
    {
      "section_name": "International Relations",
      "description": "Developments in global politics.",
      "article_ids": ["article-uuid-1", "article-uuid-2"]
    }
  ],
  "pdf_download_url": "https://storage.padhakuportal.com/magazines/2026/06/june-2026-digest.pdf",
  "pages_count": 48
}
```

---

## 3. Dependencies
- **Database Service**: PostgreSQL/PGVector for querying daily news records.
- **Storage Client**: AWS S3/Google Cloud Storage integrations for uploading PDF assets.
- **PDF Compiler**: Weasyprint CLI (run in isolated sub-process) or Puppeteer Server.
- **Font Assets**: Standard open-source Sans-Serif font binaries.

---

## 4. Configuration
Key configurations managed via environment variables:

| Environment Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `PDF_RENDER_TIMEOUT_SEC`| Integer | `180` | Render timeout before killing sub-process. |
| `STORAGE_BUCKET_NAME` | String | (Required) | Target bucket name. |
| `ASSET_CDN_PREFIX` | String | `https://storage.padhakuportal.com` | Public CDN endpoint prefix. |
| `WEASYPRINT_BIN_PATH` | String | `/usr/bin/weasyprint` | Binary executable path. |

---

## 5. Validation Rules
1. **Reference Check**: All array items in `article_ids` must map to existing database articles with status `PUBLISHED`.
2. **Date Alignment Check**: The publish date of all referenced articles must match the target `issue_month`.
3. **Format Integrity**:
   - `pdf_download_url` must match valid URL format and start with `ASSET_CDN_PREFIX`.
   - `pages_count` must be within range $[10, 300]$.
4. **Layout Check**: No blank pages inside the document (checked using Puppeteer page-structure assertions).

---

## 6. Communication Rules
- **Compilation Trigger**: Listens on RabbitMQ queue: `queue.agent.magazine.compile`.
- **Completion Event**: Emits event on `exchange.content.published` routing key `magazine.ready` with the payload containing the magazine record ID and the download URL.

---

## 7. Security
- **Access Control**: Storage bucket write operations use short-lived IAM credentials.
- **Malware Scanning**: Inputs are sanitized to prevent CSS injection inside the HTML-to-PDF engine.
- **Network Boundaries**: Outbound calls from Weasyprint engine are blocked to prevent Server-Side Request Forgery (SSRF) when compiling templates with external images.
