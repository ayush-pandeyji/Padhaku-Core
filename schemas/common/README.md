# Common Schema Domain

This directory contains the reusable base schemas inherited or referenced by all content entities across the Padhaku Ecosystem.

---

## 1. Overview
The common folder houses metadata templates, difficulty models, tags taxonomy, and lifecycle state structures. Standardizing these fields ensures data compatibility across distinct platforms (e.g., Portal, Juniors).

## 2. Folder Purpose
To eliminate schema duplication and maintain data consistency. Fields like `created_at` or `difficulty` are structurally identical whether they exist inside a quiz, lecture note, or student submission. Decoupling them allows us to modify general system behavior (such as adding a language translation tag) without updating separate schema definitions.

## 3. Design Philosophy
*   **Encapsulated Fields**: Each file defines a narrow, focused scope (Single Responsibility Principle).
*   **Composition Over Inheritance**: Entities build their structures by embedding these shared schemas as objects (e.g., `metadata` is a root property on `quiz`).
*   **Immutability**: Shared schemas are designed to be stable and are updated only during major system version iterations.

## 4. File Descriptions
*   [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md): Audit logs, platform IDs, visibility status, content hashes, and version identifiers.
*   [difficulty.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/difficulty.schema.md): Static and adaptive cognitive ratings.
*   [status.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/status.schema.md): Editorial state lifecycle machine.
*   [tags.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/tags.schema.md): Academic taxonomy fields.

## 5. Examples
For code-level examples of embedding metadata, difficulty, or tag items in other schemas, refer to [platform.schema.md](file:///a:/GitHub/Padhaku-Core/config/platform.schema.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
If the ecosystem integrates automated copyright validation:
1.  Define a new schema `schemas/common/copyright.schema.md`.
2.  Add properties for licensing models, author agreements, and permissions.
3.  Inject this schema into `metadata.schema.md`.

## 7. Best Practices
1.  **Uniform Embedding**: Always name the metadata property `metadata` and the difficulty property `difficulty` on all child entities.
2.  **Referential Checks**: Ensure status values are validated against the states defined in `status.schema.md`.
3.  **Strict Enums**: Keep tag category identifiers aligned with standard taxonomy databases.
