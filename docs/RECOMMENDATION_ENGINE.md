# Enterprise Recommendation Engine

This document details the architecture, models, and workflows powering the **Enterprise Recommendation Engine**.

---

## 1. System Architecture

The recommendation pipeline evaluates student study patterns, performance accuracy, and active course syllabus trees to suggest hyper-personalized resources.

```
Student Performance Profile ──> Personalization Engine ──> Recommended Study Plan
                                           │
                                  (Bloom's Pacing Check)
                                           │
                                           ▼
                                 [RecommendationEngine]
                                 ├── Rule-Based Router
                                 ├── AI-Assisted Advisor (Gemini)
                                 └── CF/Content Filtering
```

---

## 2. API Schema Reference

### Generate Student Recommendation List
- **Route**: `POST /api/v1/recommendations/student`
- **Payload**:
```json
{
  "userId": "std-892",
  "branch": "CSE",
  "semester": 5,
  "department": "Computer Science",
  "exam": "GATE",
  "studyTimeMinutesPerDay": 120,
  "learningSpeed": "fast",
  "bookmarks": [],
  "downloadsCount": 5,
  "searchHistory": [],
  "weakTopics": ["Data Structures", "Operating Systems"],
  "strongTopics": ["Computer Networks"],
  "quizAccuracy": 0.55,
  "revisionFrequencyDays": 7,
  "previousPerformanceScore": 0.60
}
```

### Generate Calendar Planner
- **Route**: `POST /api/v1/recommendations/planner`
- **Payload**:
```json
{
  "profile": { ... },
  "planType": "exam_countdown"
}
```
- **Response**: Returns a study plan schedule split into Phase I (Weak syllabus), Phase II (PYQ practice), and Phase III (Mock tests).
