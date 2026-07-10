# Search Agent

The **Search Agent** manages content indexing and search capabilities for the Padhaku-Core platform. It uses a high-performance Meilisearch cluster to provide fast full-text searches over questions, study materials, syllabi, and user files.

---

## Purpose
The primary purpose of the Search Agent is to deliver relevant, low-latency search results for students and teachers browsing educational resources. By optimizing indexes, managing stop-words, compiling synonyms, and tuning typo tolerance, it ensures users find the target study files instantly.

## Responsibilities
- Synchronize database additions, edits, and deletions with Meilisearch indexes.
- Parse user search queries, applying filters (e.g. subject, grade, difficulty) and sort parameters.
- Manage search configurations including ranking rules, stop-words, synonyms, and typo tolerance.
- Return structured search result payloads containing matches and highlights.

## Scope
- **In-Scope**:
  - Full-text search querying and indexing.
  - Multi-attribute filtering (subject, topic, grade, metadata).
  - Search suggestion/autocomplete generation.
- **Out-of-Scope (Non-Responsibilities)**:
  - Performing semantic vector duplicate checks (delegated to `duplicate-checker-agent`).
  - Serving user-facing search screens or handling CSS/HTML layouts.
  - Running recommendations based on user profiles (delegated to `recommendation-agent`).

## Dependencies
- **Upstream Agents**: `publisher-agent` (notifies search-agent when new content is ready to index).
- **Databases/Services**: Meilisearch (search engine server), PostgreSQL (source of truth database).

## Key Examples
- **Input**: User searches for *"Newton's laws of motion"* filtered by Grade 9.
- **Output**: Ranked list of matching study documents and quiz questions containing highlighted text matches.

---

## Future Improvements
- **Hybrid Semantic Search**: Integrate vector-based search alongside keyword search (BM25) inside Meilisearch to allow conceptual searches.
- **Dynamic Synonym Learning**: Automatically detect related words based on user click logs to enhance synonym mapping dictionaries.

## Related Agents
- [Duplicate Checker Agent](../duplicate-checker-agent/README.md)
- [Recommendation Agent](../recommendation-agent/README.md)
