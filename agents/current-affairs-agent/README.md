# Current Affairs Curation Agent

The **Current Affairs Curation Agent** is a core component of Padhaku-Core, designed to curate, analyze, and format news events specifically tailored for competitive government examinations (such as UPSC, SSC, and state services). It converts raw information from news feeds, portals, and official bulletins into structured daily learning materials, summaries, and mock exam questions (MCQs).

---

## 1. Purpose
The primary purpose of the Current Affairs Curation Agent is to solve the problem of information overload for competitive exam aspirants. It automates the extraction, categorization, summarization, and assessment generation of daily news, ensuring that student learning material is highly relevant, educational, and mapped to the target syllabus.

---

## 2. Responsibilities
- **Feed Ingestion**: Monitored ingestion of news articles, press releases, and editorial updates from official sources (e.g., PIB, Press Trust of India, major national dailies).
- **Syllabus Mapping**: Automatic tagging and mapping of news updates to specific exam syllabus topics (e.g., GS Paper II - Polity, GS Paper III - Economy).
- **Analytical Summarization**: Distilling long articles into clear, concise, exam-oriented summaries focusing on "why it is in the news" and "analytical significance."
- **MCQ Generation**: Generating high-quality Multiple Choice Questions (MCQs) with detailed answer keys and referential explanations based directly on the ingested articles.
- **Metadata Management**: Tagging curations with metadata including target examinations, difficulty levels, and core syllabus categories.

---

## 3. Scope
- **In-Scope**:
  - National and international news of developmental significance.
  - Economy updates, budget declarations, and monetary policies.
  - Advances in Science & Technology and major space missions.
  - Environmental alerts, policy changes, and conservation announcements.
  - Generation of mock study questions and corresponding explanations.
- **Out-of-Scope**:
  - Local crimes, sensationalized entertainment news, routine political commentary, and gossip.
  - Direct delivery to frontend client applications (delegated to the Publisher Agent).
  - Translating content into languages other than English and Hindi (delegated to translation microservices).

---

## 4. Inputs & Outputs

### Inputs
- News Feed URLs (RSS, JSON, scraped HTML).
- Run Configuration (Target Date, Exam Targets: e.g., `['upsc', 'ssc']`).
- Raw Text Data from news sources.
- Mapped Syllabus Reference Files.

### Outputs
- **Daily Digest Payload**: Structurally validated JSON files containing categorized news articles, summaries, and MCQ blocks conforming to the `current-affairs` schemas.

---

## 5. Related Agents & Integrations
- **[magazine-agent](file:///a:/GitHub/Padhaku-Core/agents/magazine-agent/)**: Compiles these daily digests into comprehensive monthly PDF reviews.
- **[scheduler-agent](file:///a:/GitHub/Padhaku-Core/agents/scheduler-agent/)**: Triggers the current affairs curation run daily at 01:00 UTC.
- **[publisher-agent](file:///a:/GitHub/Padhaku-Core/agents/publisher-agent/)**: Reviews metadata and publishes approved curations to the live database.
- **[notification-agent](file:///a:/GitHub/Padhaku-Core/agents/notification-agent/)**: Dispatches alerts to students upon publication of daily news digests.

---

## 6. Non-Responsibilities
- Does not edit database state directly.
- Does not review, verify, or override human reviewer marks.
- Does not run server backups or database maintenance procedures.

---

## 7. Examples
Below is an example of an ingested news item that has been curated and exported by the agent:

```json
{
  "curation_id": "ca_98fa789b_2026",
  "title": "16th Finance Commission Consultations Begin",
  "category": "Economy & Federal Finance",
  "summary_bullet_points": [
    "The 16th Finance Commission has initiated formal consultations with state governments regarding devolution of tax revenue.",
    "Key focus points include balancing the vertical fiscal imbalance and addressing demands for special state categorizations.",
    "The recommendations will govern tax distributions for a five-year period starting April 1, 2027."
  ],
  "syllabus_tags": {
    "subject": "Polity & Governance",
    "topic": "Federal Structure and Finances",
    "paper": "GS Paper II"
  },
  "mcqs": [
    {
      "question": "Which article of the Indian Constitution mandates the setup of the Finance Commission?",
      "options": [
        "Article 268",
        "Article 280",
        "Article 300",
        "Article 312"
      ],
      "correct_answer": "Article 280",
      "explanation": "Article 280 of the Constitution of India provides for the establishment of a Finance Commission every five years or earlier by the President."
    }
  ]
}
```

---

## 8. Acceptance Criteria
- 100% of curated payloads must match the `news.schema.md` template without structure errors.
- Every generated MCQ must have exactly one correct answer matching one of the options.
- The average processing time per news feed item must remain under 15 seconds.
- Every summary must achieve a coherence score of 4.5/5 or higher under automated LLM evaluation.

---

## 9. Definition of Done (DoD)
1. Unit tests written and passing with a minimum of 80% coverage.
2. Code style verified against standard project linters (no style warnings).
3. JSON schema verification passes for all test fixtures.
4. Documentation updated across README.md, SPECIFICATION.md, and DOCUMENTATION.md files.
5. Code merged into the development branch and verified on the staging cluster.
