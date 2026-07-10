# Analytics Schema Domain

This directory defines the data schemas for tracking content engagement, quiz attempts, completion rates, and learning growth metrics in the Padhaku Ecosystem.

---

## 1. Overview
The analytics folder structures user performance telemetry. It maps logs detailing resource views, quiz durations, and correct answer ratios.

## 2. Folder Purpose
To track learning effectiveness. Designing canonical analytics schemas ensures that logging workers, BI reporting pipelines, and AI recommendation engines process telemetry uniformly, identifying struggle areas for students.

## 3. Design Philosophy
*   **Decoupled Events**: Telemetry logs are stored independently from users and learning content, preventing write locks on primary transactional tables.
*   **Time-Series Ready**: Metrics are structured to support time-series databases, recording event occurrences with precise UTC timestamps.
*   **Privacy Aware**: Restrict logging of personal identifiers, preserving user privacy.

## 4. File Descriptions
*   [analytics.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/analytics/analytics.schema.md): Data schema for logging page views, quiz durations, correct answer ratios, and learning progress.

## 5. Examples
For code-level examples of analytics logs, refer to the schema files or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce AI model calibration logs:
1.  Extend `analytics.schema.md` with an `ai_feedback_loop` block.
2.  Log metrics like prompt version IDs, generation tokens, and model response times.
3.  Deploy. Data scientists can now audit AI performance and tuning metrics.

## 7. Best Practices
1.  **High Write Speed**: Design schemas to be write-optimized. Keep fields clean and nested arrays flat.
2.  **UTC Timestamps**: Log all events with UTC timestamps.
3.  **Strict Anonymization**: Never store user passwords, emails, or personal identification records in analytics logs. Use only obfuscated UUID keys.
