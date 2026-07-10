# Tags Schema Specification

This schema defines the hierarchical academic taxonomy tags used to organize, index, search, and target all educational materials in the Padhaku Ecosystem.

---

## 1. Overview
The Tags block provides a standard structural taxonomy. Rather than simple strings, tags are structured objects to support academic lookups (e.g., locating every MCQ on "Integrals" under "CBSE Class 12 Math").

## 2. Purpose
To enable search indexing, personalized student dashboard filtering, syllabus mapping, and automated recommendation feeds.

## 3. Scope
Referenced by all content schemas including quizzes, lecture notes, assignments, news digests, and student user trackers.

---

## 4. Field Definitions

| Field | Data Type | Constraint | Required | Description & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `subject` | String | Max: 100 chars | **Yes** | Academic domain (e.g., `Computer Science`, `Mathematics`). |
| `branch` | String | Max: 100 chars (or null) | No | Engineering branch/major (e.g., `CSE`, `ECE`, `ME`). |
| `chapter` | String | Max: 150 chars | **Yes** | Standard syllabus chapter name (e.g., `Linked Lists`). |
| `semester` | Integer | Range: 1 to 8 (or null) | No | Target college semester (for higher education portals). |
| `university`| String | Enum/ID (or null) | No | University profile key (e.g., `vtu`, `mu`). |
| `curriculum`| String | Enum/ID (or null) | No | K-12 board curriculum code (e.g., `cbse`, `icse`). |
| `exam` | String | Enum/ID (or null) | No | Competitive exam target (e.g., `jee`, `gate`, `upsc`). |
| `topic` | String | Max: 150 chars | **Yes** | Fine-grained concept label (e.g., `Singly Linked Lists`). |
| `keywords` | Array | Strings, Max 10 items | **Yes** | Search keywords for indexing optimization. |

---

## 5. Validation Rules
1.  **Mutual Exclusivity**: If `university` or `branch` is populated, `curriculum` must be null (higher-ed vs. school level isolation).
2.  **Required Chapter Topic Hierarchy**: `topic` must be a subclass or concept under the defined `chapter` in the standard curriculum metadata database.
3.  **Lowercase Keywords**: All items in the `keywords` array must be stored as lowercase strings to prevent index mismatches.

---

## 6. Relationships
*   `university` must reference registered keys in `platforms/portal.yaml`.
*   `curriculum` must reference registered keys in `platforms/juniors.yaml`.
*   `exam` must reference registered keys in `platform.schema.md` (competitive exam targets).

---

## 7. Examples

### Engineering Higher Education Example
```json
{
  "subject": "Data Structures and Algorithms",
  "branch": "Computer Science and Engineering",
  "chapter": "Linked Lists",
  "semester": 3,
  "university": "vtu",
  "curriculum": null,
  "exam": "gate",
  "topic": "Circular Linked Lists",
  "keywords": ["linked list", "data structures", "memory allocation", "pointers"]
}
```

### School Education Example
```json
{
  "subject": "Physics",
  "branch": null,
  "chapter": "Optics",
  "semester": null,
  "university": null,
  "curriculum": "cbse",
  "exam": "jee",
  "topic": "Reflection of Light",
  "keywords": ["mirrors", "light", "refraction", "focal length"]
}
```

---

## 8. Design Considerations & Best Practices

### Design Considerations
*   **Taxonomy Cleanliness**: AI Content pipelines must validate generated tags against the master taxonomy dictionary to prevent spelling drift (e.g., "Maths" vs "Mathematics").
*   **Search Optimization**: Keywords are indexed as search tags in Meilisearch.

### Common Mistakes
*   *Mixing university and school boards*: Populating both `university` and `curriculum` fields on a single asset.
*   *Drifting keywords*: Storing long phrases inside `keywords` instead of simple terms.

---

## 9. Future Enhancements
*   **Dynamic Concept Map Graph Nodes**: Map tags to a Neo4j Graph DB representing prerequisite relationships (e.g., student must complete "Basic algebra" tag before unlocking "Calculus" tag).
*   **Auto-Tagging AI Classifiers**: Implement automated tagging services that read the content text and recommend tags.
