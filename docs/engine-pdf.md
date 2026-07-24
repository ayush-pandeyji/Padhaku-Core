# PDF Intelligence Engine (Sprint 7)

The PDF Intelligence Engine processes uploaded PDF files from Cloudflare R2, extracts texts, identifies formulas, and builds study guides.

## Features
- **R2 Retrieval**: Loads the binary PDF payload from the R2 bucket.
- **Text & Formula Extraction**: Performs text parsing (supports OCR mode fallback).
- **Study Guide Generation**: Triggers `NotesEngine` to create markdown chapter summaries.
- **Quiz Building**: Triggers `QuizEngine` to generate assessment questions from PDF content.

## API Endpoint
`POST /api/v1/ai/pdf/process`

### Request Body
```json
{
  "fileId": "materials/syllabus-cse.pdf",
  "subject": "Syllabus Overview",
  "extractFormulas": true,
  "generateNotes": true,
  "generateQuiz": true
}
```
