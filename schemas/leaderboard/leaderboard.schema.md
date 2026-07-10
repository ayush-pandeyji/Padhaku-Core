# Leaderboard Schema Specification

This schema defines the structure for student experience points (XP), badge collections, daily streaks, task accuracy ratings, and multi-tier institutional rankings in the Padhaku Ecosystem.

---

## 1. Overview
The Leaderboard schema models gamified student achievements. It records performance indices, streaks, and ranks without bloating standard core user profile records.

## 2. Purpose
To drive student engagement dashboards, configure competitive rank divisions, and fuel incentive recommendations.

## 3. Scope
Linked directly to user profiles, serving search indexes and leaderboards.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `metadata` | Object | See [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md) | **Yes** | Standard audit and versioning header. |
| `user_id` | String | UUIDv4 format | **Yes** | Reference to the student profile ID. |
| `global_rank` | Integer | Minimum: 1 | **Yes** | Standings calculated globally. |
| `xp_total` | Integer | Minimum: 0 | **Yes** | Lifetime experience points earned. |
| `points_balance` | Integer | Minimum: 0 | **Yes** | Redeemable reward points. |
| `badges` | Array | Badge items (see below) | **Yes** | Unlocked visual badges and awards. |
| `daily_streak` | Integer | Minimum: 0 | **Yes** | Count of consecutive study days. |
| `longest_streak` | Integer | Minimum: 0 | **Yes** | Highest streak milestone achieved. |
| `quiz_accuracy` | Float | Range: 0.0 to 1.0 | **Yes** | Overall correct answer ratio on quizzes. |
| `assignment_rate`| Float | Range: 0.0 to 1.0 | **Yes** | Assignment completion rate. |
| `dpp_rate` | Float | Range: 0.0 to 1.0 | **Yes** | DPP completion rate. |
| `branch_rank` | Integer | Minimum: 1 (or null) | No | Rank within branch (Portal students only). |
| `college_rank` | Integer | Minimum: 1 (or null) | No | Rank within college (Portal students only). |

### `badges` Array Item
*   `badge_id` (String, **Req**): Unique badge identifier.
*   `badge_name` (String, **Req**): Display title (e.g. "Math Wizard").
*   `icon_url` (String, **Req**): Absolute cloud URI to the badge icon.
*   `earned_at` (DateTime, **Req**): Timestamp when earned.

---

## 5. Validation Rules
1.  **Streak Validation**: `longest_streak` must be greater than or equal to `daily_streak`.
2.  **Mutual Exclusivity**: If `branch_rank` or `college_rank` is populated, the user's platform in metadata must be `padhaku-portal`.
3.  **Accuracy Bounds**: Accuracy ratios (`quiz_accuracy`, `assignment_rate`, `dpp_rate`) must be float values rounded to two decimal places.

---

## 6. Relationships
*   Embeds [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md).
*   `user_id` references [user.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/users/user.schema.md).

---

## 7. Examples

```json
{
  "metadata": {
    "id": "l95d9c24-5e8a-4d76-88ab-fcf2d1396a55",
    "platform": "padhaku-portal",
    "created_by": "s25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": null,
    "version": 1,
    "language": "en",
    "status": "APPROVED",
    "visibility": "PUBLIC",
    "content_hash": "c2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9818"
  },
  "user_id": "u25e4c23-5e8a-4d76-88ab-fcf2d1396a88",
  "global_rank": 42,
  "xp_total": 12450,
  "points_balance": 350,
  "badges": [
    {
      "badge_id": "badge-recursion-master",
      "badge_name": "Recursion Master",
      "icon_url": "https://storage.padhakuportal.com/badges/recursion-master.svg",
      "earned_at": "2026-07-09T18:00:00.000Z"
    }
  ],
  "daily_streak": 12,
  "longest_streak": 24,
  "quiz_accuracy": 0.88,
  "assignment_rate": 0.95,
  "dpp_rate": 0.90,
  "branch_rank": 3,
  "college_rank": 8
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Performance Scaling**: Leaderboard ranks are updated asynchronously using background workers. Avoid calculating ranks on every user action to prevent database locking.
*   **XP to Level Conversions**: Keep XP to Level calculations strictly in the client model libraries based on standard mathematical algorithms (e.g. $Level = 1 + \lfloor 0.1 \times \sqrt{XP} \rfloor$) rather than storing level fields here.

### Common Mistakes
*   *Replicating user names*: Committing the student's name directly in this schema. Ranks should store only `user_id` and refer to the user profile table to resolve names during UI rendering.

---

## 9. Future Enhancements
*   **Rank Change Indicators**: Tracking direction of rank change (`rank_movement: "UP" | "DOWN" | "STEADY"`).
*   **Mascot Avatar Unlocks**: Support fields linking earned badges to custom student avatar cosmetics.
