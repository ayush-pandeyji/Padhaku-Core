# Leaderboard Schema Domain

This directory defines the data schemas for student rankings, experience points (XP), badge achievements, streaks, and institutional comparisons in the Padhaku Ecosystem.

---

## 1. Overview
The leaderboard folder structures gamification rules. It handles user rankings, XP, daily streak details, badges earned, and comparisons at the branch or college level.

## 2. Folder Purpose
To encourage engagement. Standardizing gamification metrics allows both Padhaku Portal and Padhaku Juniors frontends to build competitive dashboards, reward completion tasks, and display badges uniformly.

## 3. Design Philosophy
*   **Separation of State**: Rank and points are decoupled from raw student profiles, allowing Redis or fast caching engines to write and compute standings without locking user accounts.
*   **Streak-Validation Centric**: Daily streaks enforce strict timezone-aware validation ranges to calculate active learning streaks.
*   **Multi-Dimensional Standings**: Support filtering leaderboards across multiple dimensions (e.g. global rank, college rank, branch rank).

## 4. File Descriptions
*   [leaderboard.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/leaderboard/leaderboard.schema.md): Data schema for student points, streaks, badges, accuracy ratings, and college placements.

## 5. Examples
For code-level examples of leaderboards and gamification payloads, refer to the schema files or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce localized seasonal tourney leaderboards:
1.  Extend `leaderboard.schema.md` with an `event_id` attribute.
2.  Define tournament duration boundaries.
3.  Deploy. Students can now participate in weekly code sprints or science tournaments.

## 7. Best Practices
1.  **Streak Validation**: Use timezone offsets to verify if a user has completed a task within their local calendar day.
2.  **No Points Replications**: Store only current points totals in the leaderboard schema. Point history logs belong to transactional ledger databases.
3.  **Strict Badge Limits**: Enforce unique IDs for badge assets.
