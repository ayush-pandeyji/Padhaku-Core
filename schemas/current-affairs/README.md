# Current Affairs Schema Domain

This directory defines the data schemas for daily news digests, exam-relevant analyses, and periodic magazine compilations in the Padhaku Ecosystem.

---

## 1. Overview
The current-affairs folder structures periodic learning materials. It maps daily news articles to exam relevance metrics and combines them into monthly review magazines.

## 2. Folder Purpose
To maintain structured current affairs feeds. Decoupling news and magazines from detailed engineering coursework allows the platform to run specialized scraping, summary, and verification pipelines targeted at government and competitive exam aspirants (e.g. UPSC, SSC).

## 3. Design Philosophy
*   **Actionable Summaries**: News items focus on bulleted summaries and clear linkages to specific exam syllabus topics rather than repeating complete article texts.
*   **Source Verifiability**: Every current affairs record requires authoritative references and trust ratings.
*   **Modular Compilations**: Magazines do not replicate articles; they act as curated containers grouping daily news article references by category.

## 4. File Descriptions
*   [news.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/current-affairs/news.schema.md): Schema for daily news digests, category mappings, and syllabus alignments.
*   [magazine.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/current-affairs/magazine.schema.md): Compilation model for monthly current affairs journals and editorial commentaries.

## 5. Examples
For code-level examples of current affairs documents, refer to the schema files or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce interactive quiz integrations within articles:
1.  Extend the `news.schema.md` with a `related_questions` array.
2.  Reference MCQ question IDs that test the article's concepts.
3.  Deploy. Students reading about a news event can immediately take a 2-question review quiz.

## 7. Best Practices
1.  **Exhaustive Tagging**: Link every news article to a specific exam and syllabus topic (e.g. "Polity", "Environment").
2.  **UTC Dates**: Record the original publication date and time in UTC.
3.  **Strict Summaries**: Limit AI-generated bullet counts to between 3 and 7 points per news story.
