# Analytics Agent

The **Analytics Agent** aggregates system metrics, student performance data, and engagement logs within Padhaku-Core. It processes raw events to build user skill graphs, calculate course metrics, and generate dashboards for educators and system administrators.

---

## Purpose
The primary purpose of the Analytics Agent is to provide insights into student learning trends and overall platform performance. By monitoring student quiz results, study session lengths, and system usage, it updates mastery matrices that help personalize learning pathways.

## Responsibilities
- Aggregate raw event logs from studet activities (quiz answers, time-on-page, clicks).
- Compute running performance statistics (student accuracy rate, average time per question, completion metrics).
- Generate structured dashboard reporting payloads.
- Update subject-matter mastery matrices for individuals and groups.

## Scope
- **In-Scope**:
  - Processing quiz response records and engagement telemetry.
  - Analyzing question difficulty based on historical student success rates.
  - Generating aggregated dashboard metrics.
- **Out-of-Scope (Non-Responsibilities)**:
  - Creating study materials or revision paths directly (delegated to `recommendation-agent`).
  - Serving user-facing pages or managing web application frontend (delegated to platform frontend server).
  - Executing system logging and telemetry for non-application infrastructure (handled by Prometheus/Grafana infrastructure).

## Dependencies
- **Upstream Agents**: `quiz-agent` (provides student response data).
- **Downstream Agents**: `recommendation-agent` (consumes mastery matrices to suggest content).
- **Databases**: ClickHouse (for analytics events), PostgreSQL (for persistent user metrics and mastery scores).

## Key Examples
- **Input**: Stream of quiz event logs showing student answers, timing, and score.
- **Output**: An updated skill mastery graph showing concept-level strength percentages (e.g., *Algebra: 82%*, *Calculus: 45%*).

---

## Future Improvements
- **Predictive Drop-out / Attrition Models**: Implement early-warning metrics to identify students losing engagement or falling behind curriculum timelines.
- **Real-Time Stream Processing**: Transition batch aggregation runs into fully real-time Apache Flink stream pipelines to update analytics instantly.

## Related Agents
- [Recommendation Agent](../recommendation-agent/README.md)
- [Quiz Agent](../quiz-agent/README.md)
