# Magazine Agent

The **Magazine Agent** aggregates, organizes, and formats daily current affairs entries and editorial commentaries into a printable, monthly review magazine PDF. It ensures study material remains well-structured, consistent, and easily accessible for download.

---

## 1. Purpose
The Magazine Agent automates the compilation of periodic journals. It acts as an offline content aggregator that pulls verified daily news data, organizes it by subject, formats it using printable document templates, compiles it into PDFs, uploads it to distribution storage, and triggers alert pipelines.

---

## 2. Responsibilities
- **Compilation Assembly**: Grouping selected daily news articles from a specified calendar month into distinct category sections.
- **Editorial Processing**: Integrating expert monthly commentary and executive summaries.
- **PDF Construction**: Hooking into PDF rendering engines (e.g., Weasyprint, Puppeteer) to convert styled HTML templates into high-quality PDFs.
- **Storage Deployment**: Uploading compiled documents to cloud storage buckets and generating secured, shareable download links.
- **Distribution Triggers**: Publishing notification events to alert downstream distribution systems and users.

---

## 3. Scope
- **In-Scope**:
  - Compiling monthly current affairs reviews on the 1st day of the subsequent month.
  - Applying styled, printable corporate-standard PDF formats.
  - Adding tables of contents, page numbers, and subject dividers.
  - Referencing source article IDs for content integrity.
- **Out-of-Scope**:
  - Writing or correcting daily news articles (delegated to the Current Affairs Agent and Admin review).
  - Designing graphical cover pages from scratch (uses pre-loaded template layouts).
  - Formatting content for daily micro-posts (delegated to the Social Media Agent).

---

## 4. Inputs & Outputs

### Inputs
- **Issue Month**: (e.g., `2026-06`).
- **Referenced Article IDs**: List of news IDs.
- **Editorial Copy**: Expert notes input payload.
- **Style Templates**: Printable CSS files.

### Outputs
- **Magazine Database Entry**: Structured database record mapping to the `magazine` schema.
- **Compiled PDF**: Signed, publicly downloadable PDF document.

---

## 5. Related Agents & Integrations
- **[current-affairs-agent](file:///a:/GitHub/Padhaku-Core/agents/current-affairs-agent/)**: Ingests and defines the base articles referenced in monthly collections.
- **[publisher-agent](file:///a:/GitHub/Padhaku-Core/agents/publisher-agent/)**: Coordinates the database state checks for release schedules.
- **[notification-agent](file:///a:/GitHub/Padhaku-Core/agents/notification-agent/)**: Dispatches alerts to user bases once the PDF is available.
- **[scheduler-agent](file:///a:/GitHub/Padhaku-Core/agents/scheduler-agent/)**: Triggers compilation runs on the 1st of every month at 03:00 UTC.

---

## 6. Non-Responsibilities
- Does not edit daily article files.
- Does not manage financial billing for magazine subscriptions.
- Does not translate content into physical formats (print management).

---

## 7. Examples
Below is an example of a generated magazine mapping entry:

```json
{
  "magazine_id": "m95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
  "title": "Padhaku Monthly Digest - June 2026",
  "issue_month": "2026-06",
  "sections": [
    {
      "section_name": "Polity & Governance",
      "description": "Constitutional analysis and policy changes.",
      "article_ids": ["c95d9c24-5e8a-4d76-88ab-fcf2d1396a55"]
    }
  ],
  "pdf_download_url": "https://storage.padhakuportal.com/magazines/2026/06/june-2026-digest.pdf",
  "pages_count": 48
}
```

---

## 8. Acceptance Criteria
- PDF documents must be generated within 120 seconds.
- Table of contents must match actual PDF page splits.
- All referenced daily news IDs must exist in the database; missing references fail the compilation run.
- Generated PDFs must be readable, searchable, and printable.

---

## 9. Definition of Done (DoD)
1. Unit tests for HTML to PDF compilers pass.
2. Verified that compilation output strictly adheres to `magazine.schema.md`.
3. Auto-upload integrations tested with local storage simulator.
4. Documentation updated.
5. Code merged to developments branches.
