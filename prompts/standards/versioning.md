# Prompt Versioning Specification

This document defines the semantic versioning conventions, changelog protocols, deprecation workflows, and backward compatibility rules for prompt templates in the Padhaku Ecosystem.

---

## 1. Overview
Prompt versioning ensures changes to AI instructions are tracked, audited, and deployed safely. It prevents modifications from breaking downstream parsing APIs or client layouts.

## 2. Purpose
To establish a clear workflow for modifying prompts, tracking changes, and managing rollbacks during failures.

## 3. Scope
Governs all prompt template revisions in the `prompts/` directory.

---

## 4. Semantic Versioning Rules

Prompts use SemVer format `MAJOR.MINOR.PATCH`:
*   **MAJOR**: Incremented when a prompt template changes its output structure in a way that breaks existing client parsers (e.g., changing output properties, modifying JSON schema structures).
*   **MINOR**: Incremented when instructions are tuned, formatting rules are added, or few-shot examples are updated without changing output structures (e.g., adding a warning to improve LaTeX balancing).
*   **PATCH**: Incremented for minor typo corrections, style changes, or clarifications that do not impact LLM behavior or outputs.

---

## 5. Deprecation & Lifecycle Policy

To transition from old prompt versions:
1.  **Staging Release**: Active version is tested against the new version in sandbox environments.
2.  **Deprecation Alert**: The old version is marked as `DEPRECATED` in the metadata. Warning logs are generated when the API requests this version.
3.  **Active Migration**: Downstream services are updated to reference the new version (e.g. `v2.0.0`).
4.  **End-of-Life (EOL)**: The old version is removed from GCS buckets and archived in git after 30 days of zero traffic.

---

## 6. Examples

### Metadata Version Header Block
```yaml
id: "generate-lecture-notes"
version: "2.1.0" # Major 2, Minor 1, Patch 0
status: "ACTIVE"
deprecation_date: null
changelog:
  - version: "2.1.0"
    date: "2026-07-10"
    author: "Ayush Pandey"
    description: "Added instructions to enforce LaTeX double escaping in formulas."
  - version: "2.0.0"
    date: "2026-06-15"
    author: "AI Platform Team"
    description: "Major rewrite to compile output strictly into JSON format matching NotesSchema."
```

---

## 7. Design Considerations & Best Practices

### Design Considerations
*   **Rollback Capability**: Always keep past major versions accessible under distinct git branches or database indices to support immediate rollbacks during production failures.
*   **API Version Pinning**: Clients must pin their API calls to specific major versions of prompts (e.g., loading `/prompts/notes/v2/generate-notes.yaml`) to prevent sudden changes from breaking parsers.

### Common Mistakes
*   *Modifying active files directly*: Overwriting an active prompt without incrementing versions, causing immediate parsing crashes in production if the model behaves differently.
*   *Omiting Changelogs*: Failing to document changes, leaving the team unaware of why model outputs changed.

---

## 8. Future Enhancements
*   **Git Commit Hooks**: Automated pre-commit hooks that verify if prompt changes have matching version bumps.
*   **Dynamic Staging Routers**: CI/CD pipelines that automatically route 5% of traffic to new prompt versions to verify performance before full rollouts.
