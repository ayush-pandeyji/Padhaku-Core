# Documentation Principles — Padhaku-Core

> Documentation is the product. Code is the implementation detail. A system that cannot be understood from its documentation alone is a system that cannot be maintained, extended, or operated safely at scale.

---

## Overview

Padhaku-Core follows a Documentation-First philosophy. This means that every feature, API, architectural decision, and operational procedure is documented before, during, and after implementation. Documentation is not a post-delivery chore — it is an integral part of the engineering process and is treated with the same rigour as production code.

These principles ensure that Padhaku-Core remains comprehensible to new engineers, auditable by stakeholders, and maintainable as the system grows in complexity. They apply to all documentation — technical references, ADRs, API specs, runbooks, and inline code comments.

---

## Principles

### P1: Documentation Before Implementation

**Statement**: No feature, service, agent, or significant change is implemented until its specification is documented, reviewed, and approved. The document is the contract; the code is the fulfilment of that contract.

**Rationale**: Implementation without specification creates implicit contracts that are impossible to validate, test against, or evolve safely. When a feature is documented first, disagreements about scope, interface, and behaviour are resolved in text — cheaply — rather than in code, expensively.

**In Practice**:
- A new API endpoint requires an approved OpenAPI schema entry before any route code is written
- A new Hermes agent requires an agent specification document (`/docs/agents/<agent-name>.md`) describing inputs, outputs, tools used, and failure modes
- A new Cloudflare Worker requires an architecture note explaining its scope, bindings, and interaction with other Workers
- PR templates include a mandatory "Documentation updated?" checkbox — unchecked PRs are not approved

**Anti-pattern**:
- Merging a new feature and promising to "add docs in the next PR"
- Writing a service class with undocumented methods and expecting JSDoc to substitute for a real specification

---

### P2: Every Directory Has a README.md

**Statement**: Every directory in the repository must contain a `README.md` explaining its purpose, contents, and the conventions that govern files within it. Empty or orphaned directories are not permitted.

**Rationale**: Directories without READMEs are black boxes to any engineer who hasn't worked in them before. In a codebase that spans Workers, agents, services, routes, types, and documentation, a directory-level README is the first line of onboarding for any engineer navigating an unfamiliar area.

**In Practice**:
- New directories created during feature work must include a `README.md` before the PR is mergeable
- `README.md` files contain: purpose of the directory, list of key files and what they do, conventions for adding new files, links to related documentation
- The root `README.md` contains a comprehensive project overview, quickstart guide, and a directory map
- CI validation checks that all directories contain a `README.md` — missing files block merges

**Directory README Minimum Contents**:
```markdown
# [Directory Name]

Brief one-paragraph description of this directory's purpose.

## Contents

| File / Directory | Purpose |
|---|---|
| `index.ts` | Public API surface — exports from this module |
| `*.service.ts` | Business logic services |

## Conventions

- [How to add new files to this directory]
- [Naming conventions]

## Related

- [Link to related documentation]
```

**Anti-pattern**:
- A `/src/lib/parsers/` directory with five TypeScript files and no explanation of what the parsers are for or how to add new ones
- A `README.md` that only says "This is the parsers directory"

---

### P3: Diagrams as Code — Mermaid

**Statement**: All architecture diagrams, flow diagrams, sequence diagrams, and data models must be written as Mermaid code blocks embedded in Markdown. Binary image files (PNG, SVG, draw.io) are not used for diagrams.

**Rationale**: Binary diagram files are opaque to version control — a changed PNG shows only "binary file changed", with no way to review what changed or why. Mermaid diagrams are text, live in the repository, are reviewed like code, and are always synchronised with the documentation that contains them.

**In Practice**:
- System architecture diagrams → `graph TD` or `C4Context`
- Request flow diagrams → `sequenceDiagram`
- State machines (agent states, workflow states) → `stateDiagram-v2`
- Data relationships → `erDiagram`
- Deployment topology → `graph LR`

**Example Diagram Pattern**:
````markdown
```mermaid
sequenceDiagram
    participant Client
    participant ContentWorker
    participant AIWorker
    participant D1

    Client->>ContentWorker: POST /api/v1/content/summarize
    ContentWorker->>D1: SELECT content WHERE id = ?
    D1-->>ContentWorker: ContentRow
    ContentWorker->>AIWorker: summarize(content.text)
    AIWorker-->>ContentWorker: SummaryResult
    ContentWorker-->>Client: 200 { summary }
```
````

- Diagrams are validated in CI using `@mermaid-js/mermaid-cli` — invalid syntax blocks merges
- Every architecture document must contain at least one diagram illustrating the described system

**Anti-pattern**:
- Embedding a `diagram.png` in a documentation page with no corresponding source file
- Leaving diagrams as the first version created — diagrams must be updated when the systems they describe change

---

### P4: ADR for Every Significant Decision

**Statement**: Every significant architectural, technology, or process decision must be recorded as an Architecture Decision Record (ADR). Undocumented decisions are not recognised as authoritative.

**Rationale**: Systems are built from decisions. When the context that drove a decision is lost, future engineers are left guessing — and may undo decisions that had good reasons, or fail to understand constraints they are working within. ADRs preserve institutional knowledge permanently.

**In Practice**:
- ADRs are stored in `/docs/adr/` following the format `ADR-NNNN-title-in-kebab-case.md`
- ADR format: Title, Status (Proposed / Accepted / Deprecated / Superseded), Context, Decision, Consequences, Alternatives Considered
- ADRs are numbered sequentially — never renumbered or deleted
- Superseded ADRs are marked `Superseded by ADR-NNNN` and linked to the superseding record
- Significant decisions that require an ADR include: choice of technology or framework, API versioning strategy, data model changes, agent architecture changes, security policy changes, deprecation of any service or API version

**ADR Status Lifecycle**:
```
Proposed → Accepted → [Deprecated | Superseded by ADR-NNNN]
```

**Anti-pattern**:
- Making a major technology choice in a Slack message and considering it decided
- Deleting an old ADR because the decision was reversed — it must be marked Superseded instead

---

### P5: Changelog Discipline

**Statement**: Every release must have a corresponding entry in `CHANGELOG.md` following the Keep a Changelog format. Changes are categorised as Added, Changed, Deprecated, Removed, Fixed, or Security.

**Rationale**: A well-maintained changelog is the authoritative record of what changed, when, and why — for engineers, stakeholders, and downstream consumers of the API. Without it, determining when a breaking change was introduced or what changed between two versions requires archaeology through git history.

**In Practice**:
- `CHANGELOG.md` is in the root of the repository
- Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
- Unreleased changes are accumulated under `## [Unreleased]` during development
- On release, `[Unreleased]` is renamed to the version number with the release date
- Breaking changes are clearly marked with **⚠ BREAKING** in the changelog entry
- Changelog entries are written for a human audience — not copied from commit messages verbatim

**Anti-pattern**:
- Releasing a new version without updating the changelog
- Writing changelog entries like "various fixes and improvements" with no specifics

---

### P6: Glossary Maintenance

**Statement**: All domain-specific terms, acronyms, and Padhaku-specific concepts must be defined in the project glossary (`/docs/glossary.md`). Documentation must use glossary terms consistently.

**Rationale**: The Padhaku Education Ecosystem spans multiple products and teams. Without a shared glossary, the same concept may be called "student", "learner", "user", and "pupil" in different documents — creating confusion about whether these are the same or different entities. A maintained glossary is the single source of truth for terminology.

**In Practice**:
- `/docs/glossary.md` is alphabetically ordered and cross-referenced
- When introducing a new term in documentation, it is first added to the glossary
- Terms that have a specific technical meaning in Padhaku-Core (e.g., "agent", "hermes", "binding") are defined with both a general definition and a Padhaku-specific usage note
- The glossary is reviewed for completeness as part of each major release

**Glossary Entry Format**:
```markdown
### Hermes
**Type**: Framework  
**Definition**: The Padhaku-Core agent orchestration framework. Hermes manages the lifecycle of AI agents, tool registration, context passing, and response validation.  
**See Also**: [Agent Architecture](./architecture/agents.md), [AI Principles](./principles/ai-principles.md)
```

**Anti-pattern**:
- Using "user" in one document, "student" in another, and "learner" in a third to refer to the same entity
- Creating a glossary entry that only links to another document without providing a standalone definition

---

### P7: Cross-Reference Integrity

**Statement**: All cross-references within documentation must use relative Markdown links and must point to files that exist. Broken links are treated as documentation bugs and block releases.

**Rationale**: Broken links erode trust in documentation. An engineer who clicks a link and gets a 404 (or a "file not found" in a local editor) learns that the documentation cannot be trusted — and stops reading it. Cross-reference integrity is a measurable, automatable property that must be maintained continuously.

**In Practice**:
- All internal links use relative paths: `[Engineering Principles](./engineering-principles.md)`, never absolute URLs for internal files
- CI runs `markdown-link-check` on all `*.md` files — broken links block PR merges
- When a file is renamed or moved, all references to it must be updated in the same PR
- External links (to Cloudflare docs, GitHub, etc.) are checked weekly by a scheduled CI job

**Anti-pattern**:
- `[See more here](../architecture/system-overview.md)` where `system-overview.md` does not exist yet
- Using absolute repository URLs (`https://github.com/...`) for links between files in the same repository

---

### P8: Version Headers on Documents

**Statement**: All significant documentation files must include a version header indicating the last-reviewed date, the document version, and the review owner.

**Rationale**: Documentation without version information is of unknown age and reliability. In a fast-moving platform like Padhaku-Core, a document written 18 months ago may describe a system that has since changed entirely. Version headers make the currency of documentation explicit.

**In Practice**:
```markdown
---
version: 1.2.0
last-reviewed: 2026-07-10
reviewed-by: Engineering Lead
status: current  # current | draft | deprecated
---
```

- Frontmatter version headers are required on: all principle documents, all architecture documents, all ADRs, all runbooks
- Documents with a `last-reviewed` date more than 6 months in the past are automatically flagged in the monthly documentation health report
- When a document is updated, both `version` (patch/minor/major) and `last-reviewed` must be updated

**Anti-pattern**:
- Updating a document's content without updating its `last-reviewed` date
- Omitting version headers from new documents because "it will be reviewed soon anyway"

---

### P9: No Orphaned Documents

**Statement**: Every documentation file must be reachable from a navigation root (a `README.md` or index document). Files that are not linked from any other document are not permitted.

**Rationale**: Orphaned documents are invisible. They are not discovered during onboarding, not maintained as the system evolves, and not found by engineers searching for information. They accumulate as technical debt — stale, misleading, and unremovable because no one is sure if they are still needed.

**In Practice**:
- Every new document must be linked from at least one parent document before the PR is mergeable
- `/docs/README.md` is the navigation root — it links to all major documentation sections
- CI validation (`find-orphaned-docs` script) checks that every `.md` file in `/docs/` is reachable from `/docs/README.md`
- Document deletion requires removing all inbound links in the same PR

**Anti-pattern**:
- Creating `/docs/experiments/ai-model-test.md` during a spike and forgetting to link it from anywhere or delete it after the spike
- Moving a document to a new location without updating all links to the old location

---

## Documentation Health Dashboard

The following metrics are tracked on a monthly basis to measure the health of Padhaku-Core documentation:

| Metric | Target | Current Measurement |
|---|---|---|
| Directory README coverage | 100% | CI enforced |
| Broken internal links | 0 | CI enforced |
| Orphaned documents | 0 | CI enforced |
| ADRs without status | 0 | Monthly review |
| Glossary terms without definitions | 0 | Monthly review |
| Documents past 6-month review cycle | < 5% | Monthly report |
| Mermaid diagrams with syntax errors | 0 | CI enforced |

---

## Enforcement

| Mechanism | Scope | Tooling |
|---|---|---|
| **markdown-link-check** | Broken link detection | CI Pipeline |
| **find-orphaned-docs script** | Orphaned document detection | CI Pipeline |
| **mermaid-cli validate** | Mermaid diagram syntax | CI Pipeline |
| **directory-readme-check** | README presence in all dirs | CI Pipeline |
| **Monthly doc health report** | Age, coverage, ADR status | Scheduled CI job |
| **PR Review Checklist** | Documentation completeness | Human reviewer |

---

## Related Documents

- [Engineering Principles](./engineering-principles.md)
- [Architecture Principles](./architecture-principles.md)
- [ADR Index](../adr/README.md)
- [Glossary](../glossary.md)
- [Contributing Guide](../contributing/README.md)
- [Documentation Index](../README.md)
