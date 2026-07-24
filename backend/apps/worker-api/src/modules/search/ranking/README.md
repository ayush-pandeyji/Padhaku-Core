# 📊 Enterprise Ranking Engine

The Ranking Engine is responsible for scoring and sorting search match candidates to place the most relevant documents at the top. It runs as a pure mathematical and logical orchestrator entirely decoupled from databases, controllers, and permission scopes.

---

## Architecture

```
                    Search Controller
                            │
                            ▼
                    Search Service
                            │ (Passes candidate results & options)
                            ▼
                    Ranking Engine
           ┌────────────────┼────────────────┐
           ▼                ▼                ▼
   RankingContext   RankingConfiguration  RankingStrategy
           │                │                │
           └────────────────┼────────────────┘
                            ▼
                  [Ranked Search Results]
```

---

## Ranking Pipeline

The ranking pipeline evaluates candidate matches through the following sequence:

1. **Candidate Results Input**: Receives an array of authorized `ISearchResult` matches.
2. **Score Calculation**: Sequentially applies rules and scoring parameters on title matches, snippets, keywords, and payload properties.
3. **Weight Aggregation**: Aggregates scoring factors scaled by configuration weights (e.g. title weight, recency weight, popularity weight).
4. **Tie Breaking**: If two results have identical scores, applies the selected tie-breaking strategy (Newest first, Highest popularity, Alphabetical, Highest rating, Manual priority, or Future AI recommendation).
5. **Sorting**: Sorts documents in descending order of aggregated score.
6. **Ranked Results Output**: Emits the ordered array.

---

## Multi-Factor Weight System

Scores are calculated based on the following weights resolved via `RankingConfiguration`:

| Weight Name | Default Value | Description |
|---|---|---|
| `TITLE_MATCH_WEIGHT` | `10.0` | Boost for exact title query matches. |
| `PREFIX_MATCH_WEIGHT` | `5.0` | Boost for prefix title matches. |
| `KEYWORD_WEIGHT` | `2.0` | Factor multiplied by matching query words. |
| `TAG_WEIGHT` | `3.0` | Score boost per tag match. |
| `SUBJECT_WEIGHT` | `4.0` | Boost if query matches document subject. |
| `RECENCY_WEIGHT` | `3.0` | Decay-scaled weight (higher for newer files). |
| `POPULARITY_WEIGHT` | `2.5` | Multiplier for popularity ratio. |
| `QUALITY_WEIGHT` | `3.5` | Boost for high content quality scores. |
| `DOWNLOAD_WEIGHT` | `1.5` | Log-scaled boost based on total download counts. |
| `RATING_WEIGHT` | `2.0` | Scale based on item average user rating. |
| `PLATFORM_PRIORITY_WEIGHT`| `2.0`| System/Platform overrides. |

---

## Future Integrations

### 1. Vector & Semantic Search Similarity
* **Semantic Score**: `FUTURE_SEMANTIC_SIMILARITY_WEIGHT` is prepared as a boost factor. Future providers will append `semanticScore` (vector similarity cosine distance) to the payload, which the strategy automatically scores.

### 2. AI Recommendation & Personalized Ranking
* **Personalized Context**: `RankingContext` has placeholders for personalization preferences and learning history.
* **AI Score**: `FUTURE_AI_SCORE_WEIGHT` boosts documents carrying personalized scores computed by predictive models.
