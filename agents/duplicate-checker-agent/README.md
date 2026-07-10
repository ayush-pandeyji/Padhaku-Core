# Duplicate Checker Agent

The **Duplicate Checker Agent** ensures database integrity and content diversity in Padhaku-Core. It uses vector embedding similarity checks to identify identical or near-duplicate learning objects (questions, lessons, definitions) before they are stored.

---

## Purpose
The primary purpose of the Duplicate Checker Agent is to prevent the ingestion of redundant questions or educational modules. Duplicate content dilutes the value of learning paths, skews quiz statistics, and creates a poor student experience. By calculating vector similarity scores, the agent enforces a strict unique constraint on semantic content.

## Responsibilities
- Generate vector embeddings for text payloads using embedding models.
- Query the vector database (e.g., Qdrant or pgvector) to locate near-neighbors.
- Evaluate cosine similarity against configurable similarity bounds.
- Return a detailed collision report containing similarity scores and conflicting item IDs.

## Scope
- **In-Scope**:
  - Processing academic questions, definitions, and explanations.
  - Interfacing with embedding APIs and the vector database index.
  - Near-duplicate alerting and deduplication state management.
- **Out-of-Scope (Non-Responsibilities)**:
  - Checking JSON Schema formatting (delegated to `content-validator-agent`).
  - Evaluating pedagogical structure (delegated to `review-agent`).
  - Automatically deleting duplicate content (it only flags and reports collision states).

## Dependencies
- **Upstream Agents**: `quiz-agent`, `study-material-agent` (submit candidate entries).
- **Databases**: Qdrant or Pgvector (vector storage and search).
- **Libraries**: `sentence-transformers` or OpenAI Embedding API.

## Key Examples
- **Input**: A newly drafted question: *"What is the derivative of $x^2$?"*
- **Output**: A collision report identifying that question *ID-999* (*"Find the derivative of $y = x^2$"*) has a cosine similarity of $0.98$, flagging it as a duplicate.

---

## Future Improvements
- **Cross-Lingual Deduplication**: Integrate cross-lingual embeddings (like LaBSE) to detect duplicates translated between Hindi, English, and regional languages.
- **Sub-concept Overlap Analysis**: Calculate Jaccard similarity of extracted keyword entities alongside vector similarity to detect partial overlaps.

## Related Agents
- [Content Validator Agent](../content-validator-agent/README.md)
- [Review Agent](../review-agent/README.md)
- [Search Agent](../search-agent/README.md)
