# Quiz & Assessment AI Engine (Sprint 5)

The Quiz & Assessment AI Engine generates assessment quiz pools and questions automatically using AI.

## Flow Pipeline
1. **Query Formulation**: Constructs a structured JSON response schema request for the AI.
2. **AI Question Generation**: Requests Gemini to generate single/multiple choice questions.
3. **Database Insertion**: Automatically registers the generated Quiz manifest in D1 under the `quizzes` table and inserts individual questions under `quiz_questions` with option choices.

## API Endpoint
`POST /api/v1/ai/quiz/generate`

### Request Body
```json
{
  "subject": "Database Management Systems",
  "numQuestions": 5,
  "difficulty": "medium",
  "topics": ["SQL normalization", "indexing"]
}
```
