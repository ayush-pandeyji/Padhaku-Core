# Search Agent Specification

This document details the interface schemas, events, database indexing strategies, and Meilisearch engine configurations for the **Search Agent**.

---

## 1. Data Contracts

### 1.1 Inputs (Query Request)
Search requests are received via HTTP POST query.

```json
{
  "query": "Newton laws",
  "limit": 10,
  "offset": 0,
  "filter": [
    "subject = Physics",
    "grade_level = 9"
  ],
  "sort": ["created_at:desc"]
}
```

### 1.2 Outputs (Query Results)
The response returns matching documents with highlighted sections.

```json
{
  "hits": [
    {
      "id": "doc-physics-001",
      "title": "Newton's Laws of Motion Explained",
      "content": "Newton's first law states that an object remains at rest unless acted upon by a net external force...",
      "subject": "Physics",
      "grade_level": 9,
      "created_at": 1783512345,
      "_formatted": {
        "title": "Newton's <em>Laws</em> of Motion Explained",
        "content": "Newton's first <em>law</em> states that an object remains..."
      }
    }
  ],
  "total_hits": 1,
  "limit": 10,
  "offset": 0,
  "processing_time_ms": 4
}
```

---

## 2. Meilisearch Index Configurations

The Search Agent configures Meilisearch indexes using the settings API:

### 2.1 Index: `padhaku_content` Settings

#### Ranking Rules
Ranking rules are applied in the following order of priority:
1. `words`: Results with the most query terms appear first.
2. `typo`: Matches with fewer typos are ranked higher.
3. `proximity`: Documents where search terms are closer together are ranked higher.
4. `attribute`: Ranking based on attribute importance order (e.g., `title` > `concept_name` > `content`).
5. `exactness`: Documents containing exact matches rank higher than partial matches.
6. `created_at:desc`: Secondary sorting on age.

#### Filterable & Sortable Attributes
- **Filterable Attributes**: `subject`, `topic`, `grade_level`, `content_type`, `author_id`.
- **Sortable Attributes**: `created_at`.

#### Typo Tolerance
- **Enabled**: `true`
- **Min word length for 1 typo**: 5 characters.
- **Min word length for 2 typos**: 9 characters.

#### Stop-Words List
Standard stop-words (e.g., `the`, `is`, `a`, `and`, `or`, `in`, `to`) are excluded during query parsing to prevent ranking skew.

#### Synonym Mappings
Syllabus concepts are mapped to alternative search queries:
```json
{
  "newton laws": ["laws of motion", "newtonian physics", "classical mechanics"],
  "calculus": ["differentiation", "integration", "limits"],
  "algebra": ["equations", "polynomials"]
}
```

---

## 3. Communication Rules

### 3.1 Topics Subscribed
- `content.published`: Broadcast by `publisher-agent` when new materials are ready. Triggers indexing.
- `content.archived`: Broadcast when materials are removed. Triggers deletion from index.

### 3.2 Protocols
- **Client Queries**: Served via HTTP GET/POST on port `7700` (directly routed to Meilisearch read replica instances with search-restricted keys).

---

## 4. Metrics & Logging

### 4.1 Logs
- System logs track index write status:
  `{"timestamp": "...", "action": "index_add", "document_count": 140, "duration_ms": 1200}`

### 4.2 Metrics
- `search_latency_ms`: Response time for search queries (target: < 15ms).
- `index_sync_delay_sec`: Time elapsed between database commits and search index updates.

---

## 5. Security Posture
- **Search-Limited Keys**: Client applications query Meilisearch using temporary, tenant-scoped search keys that prevent access to other databases or indexing configurations.
- **Payload Sanitization**: Raw queries are sanitized to filter out Meilisearch control characters (like quotes or logical operators) that could trigger query syntax errors or unexpected filter injections.

---

## 6. Acceptance Criteria
1. Full-text search queries must return matches in less than 20 milliseconds under a load of 100 queries/sec.
2. Typos (e.g. "Newton lws") must successfully resolve to "Newton laws" and return the same results.
3. Content deletions must be synchronized with Meilisearch indices within 5 seconds of database commit.

## 7. Definition of Done (DoD)
- Meilisearch settings initialization scripts written.
- Auto-sync database hooks verified under load tests.
- Synonyms list configured.
- Benchmark search report generated.
