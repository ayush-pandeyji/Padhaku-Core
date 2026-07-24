# 💡 Enterprise Suggestions & Autocomplete Engine

The Suggestions Engine generates intelligent term auto-completions, search histories, trending scopes, and scored popular keywords prior to text query execution.

---

## Architecture Overview

```
                      Search API Layer
                             │
                             ▼
                    Suggestion Service
                             │ (Checks cache, coordinates engines)
                             ▼
                     Suggestion Engine
           ┌─────────────────┼─────────────────┐
           ▼                 ▼                 ▼
   AutocompleteEngine   RecentSearchEngine   TrendingEngine
           │                 │                 │
           └─────────────────┼─────────────────┘
                             ▼
                     [Sorted Suggestions]
```

---

## Suggestion Lifecycles

1. **Request Received**: The API Layer forwards a suggestion request carrying context variables (User ID, Role, Academic taxonomy, etc.).
2. **Length Validation**: Rejects terms exceeding 100 characters.
3. **Cache Check**: Queries `SearchCacheManager`. If a hit occurs, returns immediately.
4. **Engine Run**:
   * **Autocomplete**: Matches prefix terms, academic branches, and entities (e.g. note, quiz).
   * **Recent**: Fetches deduplicated historical searches for guests and registered users.
   * **Trending**: Resolves daily, weekly, monthly platform-wide queries.
   * **Popular Scored**: Evaluates keyword scores factoring search volumes and success rates.
5. **Decay Applied**: Applies exponential age-decay on popular keywords.
6. **Aggregate & Deduplicate**: Dedupes suggestion matches across categories and sorts descending by computed scores.
7. **Cache & Respond**: Writes aggregated outputs to the Cache Layer and returns.

---

## Popular Scored Keyword Formula

Popular keywords are scored using search volume and search outcome success rates, decayed exponentially over time:

$$\text{Score} = (\text{SuccessCount} - \text{FailedCount}) \times \text{Frequency} \times \frac{1}{1 + \frac{\text{AgeDays}}{7.0}}$$

This growth and decay model boosts rapidly growing successful terms while decaying obsolete terms.

---

## Configuration Settings

Toggle parameters can be set via environment variable switches prefixing `SEARCH_SUGGEST_`:

* `ENABLE_SUGGEST_AUTOCOMPLETE` (Default: `true`)
* `ENABLE_SUGGEST_TRENDING` (Default: `true`)
* `ENABLE_SUGGEST_RECENT` (Default: `true`)
* `ENABLE_SUGGEST_POPULAR` (Default: `true`)
* `ENABLE_SUGGEST_SUBJECT` (Default: `true`)
* `ENABLE_SUGGEST_TEACHER` (Default: `true`)
* `ENABLE_SUGGEST_AI` (Default: `false`)

---

## Future AI Integrations

* **Predictive AI completions**: Placeholders are prepared within `AutocompleteEngine` to hook up LLM completions or phonic suggestions.
* **AI Trend prediction**: Hooks in `TrendingEngine` allow integrating vector-based seasonal trend models.
