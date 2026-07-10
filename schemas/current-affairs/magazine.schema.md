# Current Affairs Magazine Schema Specification

This schema defines the structure for monthly compilations, editorial notes, category-grouped articles, and printable PDF documents in the Padhaku Ecosystem.

---

## 1. Overview
The Magazine schema structures periodic current affairs journals. It acts as an aggregator that references daily news articles, groups them by theme, and attaches editor commentaries and PDF downloads.

## 2. Purpose
To serve as the canonical model for publishing monthly PDF magazines, structuring study paths, and managing subscriber alerts.

## 3. Scope
Governs the monthly publication releases on Padhaku Portal and exam preparation channels.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Standard academic positioning tag block. |
| `title` | String | 5 to 150 characters | **Yes** | Display title (e.g. "Monthly Current Affairs - June 2026"). |
| `issue_month` | String | Format: `YYYY-MM` | **Yes** | Target month of compilation. |
| `editorial_commentary`| String | 100 to 10000 characters | **Yes** | Expert editorial review of key monthly events. |
| `sections` | Array | Section items (see below) | **Yes** | Groupings of article references by category. |
| `pdf_download_url` | String | URL format (or null) | **Yes** | Absolute URI to the compiled, printable PDF. |
| `pages_count` | Integer | Range: 10 to 300 | No | Document length tracking. |

### `sections` Array Item
*   `section_name` (String, **Req**): Category name (e.g., "Science & Technology").
*   `description` (String, **Req**): A summary of the month's highlights in this domain.
*   `article_ids` (Array, **Req**): List of referenced UUIDv4 news articles (defined in [news.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/current-affairs/news.schema.md)).

---

## 5. Validation Rules
1.  **Issue Month Constraints**: `issue_month` must match the format `YYYY-MM` and represent a valid calendar month.
2.  **No Empty Sections**: The `sections` array must contain at least 1 section, and each section must reference at least 1 article ID.
3.  **Referential Check**: All UUIDs in `article_ids` must map to valid daily news assets.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   References daily news assets defined in [news.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/current-affairs/news.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "m95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
    "platform": "padhaku-portal",
    "created_by": "t25e4c23-5e8a-4d76-88ab-fcf2d1396a22",
    "created_at": "2026-07-01T00:00:00.000Z",
    "updated_at": "2026-07-01T00:00:00.000Z",
    "published_at": "2026-07-01T09:00:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9816"
  },
  "tags": {
    "subject": "Current Affairs",
    "branch": null,
    "chapter": "Monthly Roundup",
    "semester": null,
    "university": null,
    "curriculum": null,
    "exam": "upsc",
    "topic": "June 2026 Digest",
    "keywords": ["june 2026", "roundup", "current affairs magazine"]
  },
  "title": "Padhaku Current Affairs Digest - June 2026",
  "issue_month": "2026-06",
  "editorial_commentary": "June 2026 was marked by critical developments in federal fiscal policies and regional dialogues. Our lead editorial details the constitutional impact of the 16th Finance Commission consultations...",
  "sections": [
    {
      "section_name": "Polity & Governance",
      "description": "Analysis of constitutional consultations and administrative reforms in India.",
      "article_ids": [
        "c95d9c24-5e8a-4d76-88ab-fcf2d1396a55"
      ]
    }
  ],
  "pdf_download_url": "https://storage.padhakuportal.com/magazines/2026/06/june-2026-digest.pdf",
  "pages_count": 48
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Compile Schedules**: Monthly magazines are published on the 1st of the following month.
*   **Referential Integrity**: Linking daily news IDs instead of embedding full article copies ensures that any corrections made to a daily news item automatically reflect in the magazine.

### Common Mistakes
*   *Replicating Daily Data*: Hardcoding the bullet points of daily news inside the magazine schema, causing massive drift and validation bugs.

---

## 9. Future Enhancements
*   **Automated PDF compiler hooks**: Trigger engines that fetch referenced daily news and generate the print-ready PDF layout.
*   **Subscriber notification trigger**: Send alerts to Telegram channels and mobile users once a new monthly magazine PDF is published.
