# Recommendation Agent

The **Recommendation Agent** generates personalized learning tracks and revision paths in Padhaku-Core. It uses student mastery profiles to recommend topics, study materials, and practice questions.

---

## Purpose
The primary purpose of the Recommendation Agent is to optimize student learning curves by steering them toward content that targets their learning gaps. By identifying weak topics, calculating prerequisite dependencies, and scheduling review intervals, it helps students retain concepts efficiently.

## Responsibilities
- Analyze student mastery metrics to isolate weakness areas (mastery score $< 0.60$).
- Construct individual learning paths based on course syllabus dependency trees.
- Select specific question pools or reading material IDs for personalized quiz generations.
- Calculate spacing intervals for revision paths based on student performance.

## Scope
- **In-Scope**:
  - Recommending study material IDs and question IDs for students.
  - Generating sequence tracks of topics to study next.
  - Analyzing prerequisite nodes (syllabus graphs).
- **Out-of-Scope (Non-Responsibilities)**:
  - Aggregating quiz response logs directly (delegated to `analytics-agent`).
  - Rendering or assembling study manuals (delegated to `study-material-agent`).
  - Generating quiz questions (delegated to `quiz-agent`).

## Dependencies
- **Upstream Agents**: `analytics-agent` (feeds the student mastery metrics).
- **Downstream Agents**: `quiz-agent` / `study-material-agent` (takes output recommendations to render active content packages).
- **Databases**: PostgreSQL (concept dependency graphs, content item index).

## Key Examples
- **Input**: A request for student recommendations, including a mastery matrix: *{Algebra: 0.85, Linear Algebra: 0.35}*.
- **Output**: A recommendation payload containing targeted study module recommendations for *Linear Algebra* and related prerequisite revision nodes.

---

## Future Improvements
- **Collaborative Student Clustering**: Group similar student profiles to recommend learning tracks that succeeded for peers with similar mastery rates.
- **Multimodal Content Recommendations**: Recommend different content types (videos, interactive sandboxes, text explanations) based on student engagement patterns.

## Related Agents
- [Analytics Agent](../analytics-agent/README.md)
- [Study Material Agent](../study-material-agent/README.md)
- [Quiz Agent](../quiz-agent/README.md)
