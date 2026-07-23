# Entity Specification: `badges`

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Domain](https://img.shields.io/badge/domain-Gamification-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

The `badges` entity defines platform achievement badges (e.g., "7-Day Streak Master", "DBMS Champion", "Speed Demon") that students can unlock.

---

## Purpose

To manage achievement badge metadata, trigger criteria, and icon assets.

---

## Business Responsibilities

- Store badge name, slug, description, category, XP reward value, and R2 icon asset key.

---

## Columns

| Column Name | Data Type | Nullable | Default Value | Validation Rules | Description |
|---|---|---|---|---|---|
| `id` | `TEXT` | No | None | UUID v4 (36 chars) | Unique badge ID |
| `name` | `TEXT` | No | None | 2 to 100 characters | Display badge name |
| `slug` | `TEXT` | No | None | Lowercase `snake_case`, max 50 chars | Unique machine key |
| `description` | `TEXT` | No | None | Max 255 characters | Unlock condition description |
| `category` | `TEXT` | No | `'streak'` | Enum: `'streak'`, `'quiz'`, `'subject'`, `'special'` | Category classification |
| `icon_key` | `TEXT` | No | None | R2 object key | Icon image key in R2 |
| `xp_reward` | `INTEGER` | No | `50` | Positive integer | Bonus XP awarded upon unlock |
| `is_active` | `INTEGER` | No | `1` | Enum: `0`, `1` | Active status flag |
| `created_at` | `TEXT` | No | `datetime('now')` | ISO 8601 UTC timestamp | Creation timestamp |

---

## Relationships

### Primary Key
- `id` (UUID v4)

### Unique Constraints
- `uq_badges_slug`: `(slug)`

---

## Example Record

```json
{
  "id": "bdg-7000-4372-a567-0e02b2c3d071",
  "name": "7-Day Streak Master",
  "slug": "streak_7_days",
  "description": "Maintain a continuous learning streak for 7 consecutive days.",
  "category": "streak",
  "icon_key": "badges/icons/streak_7.webp",
  "xp_reward": 150,
  "is_active": 1,
  "created_at": "2026-01-01T00:00:00Z"
}
```
