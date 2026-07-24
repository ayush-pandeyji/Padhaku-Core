# PYQ Intelligence Engine (Sprint 4)

The PYQ Intelligence Engine retrieves and analyzes university Previous Year Questions (PYQs) stored in Cloudflare D1.

## Flow Pipeline
1. **Query & Filter**: Queries D1 repository using subject, difficulty, and year ranges.
2. **Frequency Analysis**: Identifies repeating question patterns and computes distribution metrics.
3. **Model Answer Generation**: Uses AI to generate high-scoring model answers for the top questions.
4. **Notes Generation**: Optionally triggers `NotesEngine` to generate complementary revision notes.

## API Endpoint
`POST /api/v1/ai/pyq/analyse`

### Request Body
```json
{
  "subject": "Operating Systems",
  "difficulty": "medium",
  "fromYear": 2022,
  "toYear": 2026,
  "includeModelAnswer": true,
  "generateNotes": false
}
```
