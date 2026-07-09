# Repository Structure and Layout Strategy

This document details the file and folder layout of **Padhaku-Core**.

---

## 1. Directory Structure

```
Padhaku-Core/
├── .github/           # CI/CD and GitHub config templates
├── agents/            # AI agent design docs
├── config/            # Environment configurations & variables
├── content-pipeline/  # Content creation workflows
├── docs/              # Core documentation
│   └── decisions/     # Architectural Decision Records (ADRs)
├── examples/          # Reference implementations
├── integrations/      # External integrations documentation
├── knowledge-base/    # Reference databases for agents
├── logs/              # Logging structure & rules
├── operations/        # Operational blueprints
├── prompts/           # Prompts standards
├── scheduler/         # Automated triggers & cron definitions
├── schemas/           # Data schemas (JSON Schema specs)
├── scripts/           # Deployment & maintenance scripts
├── shared/            # Common utility libs
├── templates/         # Content templates
├── tests/             # Tests plans & coverage
└── validators/        # Content verification libraries
```

---

## 2. Directory Creation Policy
1. Every directory must contain a `README.md` file explaining its scope.
2. New top-level folders require a formal Architecture Decision Record (ADR).
3. Use kebab-case for all files and folders.
