# Current Affairs Agent Technical Specification

This document provides the formal technical specification for the **Current Affairs Curation Agent** in Padhaku-Core.

---

## 1. Inputs
The agent processes ingestion jobs defined by JSON payloads matching the execution contract.

### Ingestion Request Schema
```json
{
  "job_id": "uuid-v4",
  "target_date": "YYYY-MM-DD",
  "exam_targets": ["upsc", "ssc", "banking"],
  "sources": [
    {
      "source_name": "PIB",
      "url": "https://pib.gov.in/rss/pressrelease.xml",
      "parser_type": "RSS"
    }
  ]
}
```

---

## 2. Outputs
All curations are emitted as standard structured news/MCQ objects mapped to current affairs schemas.

### Output JSON Payload Schema
```json
{
  "metadata": {
    "id": "uuid-v4-generated",
    "platform": "padhaku-portal",
    "created_at": "ISO-8601-Timestamp",
    "version": 1,
    "status": "DRAFT"
  },
  "tags": {
    "subject": "Current Affairs",
    "exam": "upsc",
    "topic": "Syllabus Topic Title",
    "keywords": ["devolution", "finance commission"]
  },
  "title": "Curation Headline",
  "content_summary": "Extracted news summary text.",
  "bullet_points": [
    "Key takeaway one.",
    "Key takeaway two."
  ],
  "source_links": [
    "https://pib.gov.in/example-press-release"
  ],
  "assessment": {
    "has_mcq": true,
    "mcq_data": {
      "question": "Which body is responsible for devolution?",
      "options": ["A", "B", "C", "D"],
      "answer": "A",
      "explanation": "Explanation referring to Article 280."
    }
  }
}
```

---

## 3. Dependencies
- **Large Language Model (LLM)**: Gemini-1.5-Pro API (via `integrations/gemini/`).
- **Duplicate Checker**: Vector similarity service (`agents/duplicate-checker/`) querying PGVector.
- **Content Validator**: Schema compliance engine (`agents/content-validator/`).
- **Database**: Reads metadata from Firestore, writes audit data.

---

## 4. Configuration
Key environment configurations required for startup:

| Environment Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | String | (Required) | API credentials for LLM calls. |
| `MAX_ARTICLES_PER_FEED` | Integer | `10` | Ingestion limit per site to avoid API quota runs. |
| `SIMILARITY_THRESHOLD` | Float | `0.85` | Threshold above which articles are rejected as duplicates. |
| `PIB_PARSER_TIMEOUT_MS` | Integer | `5000` | Ingestion scraper timeout limit. |

---

## 5. Validation Rules
1. **Bullet Count**: `bullet_points` count must be $\ge 3$ and $\le 7$.
2. **Character Count constraints**:
   - `title`: 10 to 150 chars.
   - `content_summary`: 100 to 1000 chars.
3. **MCQ Constraints**:
   - Must have exactly 4 items in the `options` array.
   - The correct `answer` string must be an exact match to one of the options.
   - Explanations must be at least 50 characters long.
4. **Keyword Exclusion**: Generated content is matched against a forbidden word dictionary (e.g. offensive, hyper-partisan terminology).

---

## 6. Communication Rules
- **Ingestion trigger**: Receives job triggers via RabbitMQ queues: `queue.agent.current-affairs.ingest`.
- **Pipeline Delivery**: Output is pushed via HTTP POST to `/api/v1/content-pipeline/submit` with headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <internal-token>`
  - `X-Correlation-ID: <uuid>`

---

## 7. Security
- **API Access**: All communication with the Gemini API is encrypted via TLS 1.3. API Keys are retrieved at runtime from Google Secret Manager.
- **Network Boundaries**: Run inside private VPC subnets with egress restricted only to verified news API domains and Google Cloud APIs.
- **PII Scrubbing**: Input text is scrubbed using Regex rules to remove personal emails, phone numbers, or credentials before sending data to LLM APIs.
