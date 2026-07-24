# Notes Generation Engine (Sprint 3)

The Notes Generation Engine handles end-to-end generation of educational notes (chapter notes, revision notes, cheat sheets, formulas, etc.) using AI.

## Flow Pipeline
1. **Validation**: Requests are validated against `NoteRequest` schemas using Zod.
2. **Context Enrichment**: Injects relevant context (using the `SearchService` to look up related notes/material).
3. **Prompt Interpolation**: Selects template based on `noteType` and interpolates context.
4. **AI Generation**: Calls Google Gemini model (`gemini-1.5-flash`) via `GeminiService`.
5. **Quality Check**: Checks output using `BasicContentQualityChecker` for minimum length and offensive terms.
6. **Formatting**: Formats output (markdown, html, json, plain).
7. **Publishing**: Optionally publishes/persists content to KV/R2/CMS.
8. **Analytics**: Logs usage event `engine_notes_generated`.

## API Endpoint
`POST /api/v1/ai/notes/generate`

### Request Body
```json
{
  "subject": "Computer Networks",
  "semester": "5",
  "branch": "CSE",
  "noteType": "chapter",
  "options": {
    "formatter": "markdown",
    "publish": "draft"
  }
}
```

### Response Body
```json
{
  "success": true,
  "data": {
    "type": "NOTES",
    "content": "Formatted notes content...",
    "metadata": {
      "provider": "gemini",
      "promptVersion": "1.0.0",
      "qualityScore": 0.85,
      "generatedAt": "2026-07-25T03:30:00.000Z"
    }
  }
}
```
