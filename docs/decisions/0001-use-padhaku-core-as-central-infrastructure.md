# ADR-0001: Use Padhaku-Core as Central Infrastructure

* **Date**: 2026-07-09
* **Status**: Approved
* **Context**: Ayush Pandey

---

## 1. Context
The Padhaku Ecosystem consists of multiple student and school portals (Padhaku Portal, Padhaku Juniors, and future exam preparation platforms). If each application implements its own AI generation, content validations, and prompt libraries, we run the risk of duplicate logic, sync issues, and high maintenance overhead.

---

## 2. Decision
Establish **Padhaku-Core** as the shared infrastructure repository for the ecosystem. It houses schemas, prompts, validators, and agent designs. It does not contain frontend code or product-specific presentation layouts.

---

## 3. Consequences
- **Benefits**: Consolidated AI infrastructure, unified validation policies, and a single source of truth for schemas.
- **Drawbacks**: Changes to shared schemas require coordinates with product frontends to prevent breaking API integrations.
