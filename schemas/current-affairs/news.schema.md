# Current Affairs News Schema Specification

This schema defines the structure for daily news articles, exam syllabus alignments, importance weights, and source references in the Padhaku Ecosystem.

---

## 1. Overview
The News schema models daily current affairs events. It formats news updates into bite-sized summaries with clear exam relevancy indices, avoiding full-text clutter.

## 2. Purpose
To serve as the data contract for automated news parsers, curate study feeds, and index current affairs for competitive exam preparers (e.g. UPSC).

## 3. Scope
Used to render daily feeds on Padhaku Portal and student mobile applications.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `tags` | Object | See [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md) | **Yes** | Standard academic positioning tag block. |
| `headline` | String | 10 to 200 characters | **Yes** | Clear, factual headline. Avoid clickbait. |
| `category` | String | Enum (see below) | **Yes** | Domain categorization of the news. |
| `source_name` | String | Max: 100 characters | **Yes** | Original publisher (e.g., "The Hindu"). |
| `source_url` | String | URL format | **Yes** | Absolute link to the original article. |
| `event_date` | String | Format: `YYYY-MM-DD` | **Yes** | The date the event took place. |
| `bullets` | Array | Strings, 3 to 7 items | **Yes** | Bulleted summary of key facts. |
| `importance_rating`| Integer | Range: 1 to 5 | **Yes** | Evaluation weight of how likely this is to be tested. |
| `syllabus_mapping` | Array | Mapping items (see below) | **Yes** | Direct connection to exam sections. |

### `category` Enum Values
*   `POLITY_GOVERNANCE`
*   `ECONOMY_DEVELOPMENT`
*   `SCIENCE_TECHNOLOGY`
*   `ENVIRONMENT_BIODIVERSITY`
*   `INTERNATIONAL_RELATIONS`
*   `HISTORY_CULTURE`
*   `GENERAL_AWARENESS`

### `syllabus_mapping` Array Item
*   `exam_id` (String, **Req**): Target competitive exam key (e.g., `upsc-cse`, `ssc-cgl`).
*   `paper_section` (String, **Req**): Syllabus paper section (e.g., `GS-II: Indian Constitution`).
*   `relevance_reason` (String, **Req**): Short explanation of why this news matters for this paper.

---

## 5. Validation Rules
1.  **Format Constraints**: `source_url` must strictly satisfy standard HTTPS URL syntax checks.
2.  **Date Flow Check**: `event_date` must not represent a future date relative to the system date.
3.  **Bullet Count Check**: The `bullets` array size must be between 3 and 7 to keep information focused.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) and [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md).
*   Referenced inside monthly aggregators (defined in [magazine.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/current-affairs/magazine.schema.md)).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "c95d9c24-5e8a-4d76-88ab-fcf2d1396a55",
    "platform": "padhaku-portal",
    "created_by": "a25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9815"
  },
  "tags": {
    "subject": "Current Affairs",
    "branch": null,
    "chapter": "Polity",
    "semester": null,
    "university": null,
    "curriculum": null,
    "exam": "upsc",
    "topic": "Constitutional Bodies",
    "keywords": ["finance commission", "article 280", "fiscal federalism"]
  },
  "headline": "16th Finance Commission Holds First Regional Consultation",
  "category": "POLITY_GOVERNANCE",
  "source_name": "The Hindu",
  "source_url": "https://www.thehindu.com/news/national/16th-finance-commission-consultation/article680122.ece",
  "event_date": "2026-07-09",
  "bullets": [
    "The 16th Finance Commission has commenced its state-level regional consultations in Hyderabad.",
    "Key focus areas include the vertical devoluon ratio of tax pools and municipal financing grants.",
    "Article 280 of the Constitution mandates the Commission to establish distribution terms every 5 years."
  ],
  "importance_rating": 5,
  "syllabus_mapping": [
    {
      "exam_id": "upsc-cse",
      "paper_section": "GS-II: Statutory, regulatory and various quasi-judicial bodies",
      "relevance_reason": "Direct constitutional mandate analysis under Article 280 is a core topic in GS-II Mains."
    }
  ]
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Decoupled Text**: Storing clean, bulleted strings rather than large, messy raw HTML texts scraped from news sites prevents rendering and security validation issues on clients.
*   **Structured Exam Relevance**: Mapping news directly to syllabus sections enables the feed system to recommend specific articles only to students preparing for those specific exams.

### Common Mistakes
*   *Scraping raw HTML*: Committing HTML structures containing advertisements or scripts to the `bullets` array, breaking clean layouts.

---

## 9. Future Enhancements
*   **Automatic Fact-Checking Trust Index**: AI workflows that compare headlines across multiple sources to score the accuracy of a news item.
*   **TTS Voice Digest**: Automated generators that compile the bullets of the top 5 high-importance daily articles into a short audio podcast for students.
