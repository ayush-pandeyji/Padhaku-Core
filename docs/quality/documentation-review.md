# Documentation Review Guidelines — Padhaku-Core Quality

This document defines the review criteria for documentation updates, ensuring all engineering plans, API specifications, and architectural diagrams remain accurate, clean, and consistent.

---

## Documentation Standards

All engineering documentation in Padhaku-Core must satisfy the following criteria:

### 1. Structural Standards
- Every directory must contain a `README.md` file introducing the directory's purpose and sub-contents.
- File names must follow the `kebab-case` naming convention (e.g., `api-contract.md`, not `APIContract.md`).
- Document headers must utilize standard Markdown syntax (`#`, `##`, `###`) in a logical hierarchical flow.

### 2. Diagram Validation (Mermaid)
- Diagrams must use valid Mermaid v10 syntax.
- Node labels containing special characters (slashes, parentheses, brackets, or newlines) must be enclosed in double quotes: `A["Label (extra context)"]`.
- Diagrams must be previewed locally using tools like VS Code Mermaid extensions or `mermaid.live` before submission.

### 3. Cross-Reference Integrity
- Markdown links to other documentation files must use relative file paths or absolute workspace links using the `file://` scheme.
- **No Dead Links**: Every link must resolve to a valid file inside the repository.
- Ensure any file renaming updates all corresponding links in `docs/INDEX.md` and related documents.

### 4. Versioning & Headers
- High-priority documents (APIs, Database schemas, Architecture plans) must contain version headers in their front matter:
  ```markdown
  ---
  Version: 1.0.0
  Date: 2026-07-10
  Author: Platform Team
  Status: Approved
  ---
  ```

---

## Documentation Verification Process

1. **Local Preview**: Run markdown linters locally to check for syntax issues.
2. **Reviewer Sign-off**: Documentation updates must be reviewed by at least one maintainer or peer agent.
3. **Index Update**: Ensure any new documents are indexed correctly in the main directory: [docs/INDEX.md](file:///a:/GitHub/Padhaku-Core/docs/INDEX.md).
