# Current Affairs Automation Engine (Sprint 8)

The Current Affairs Automation Engine parses news feeds, classifies items, and generates daily digests and assessments.

## Features
- **Categorization**: Groups current affairs under politics, economics, science, world, and technology.
- **Multilingual Support**: Uses `ILanguageProcessor` to translate generated digests.
- **Assessment Creation**: Auto-generates matching daily quiz challenges via `QuizEngine`.
- **Social Media Broadcast**: Automatically creates accompanying social media promo campaigns.

## API Endpoint
`POST /api/v1/ai/current-affairs/digest`

### Request Body
```json
{
  "category": "science",
  "numStories": 5,
  "language": "hi",
  "generateQuiz": true,
  "generateSocialPosts": true
}
```
