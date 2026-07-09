# 🏷️ Repository Labels — Padhaku-Core

> **Purpose**: Standardized label taxonomy for issues, pull requests, and project boards.
> Apply labels consistently to enable filtering, automation, and reporting.

---

## 🔴 Priority

| Label | Hex Color | Description |
|-------|-----------|-------------|
| `P0-Critical` | `#B60205` | Production outage or data loss — must fix immediately |
| `P1-High` | `#D93F0B` | Major functionality broken — fix within 24–48 hours |
| `P2-Medium` | `#FBCA04` | Important but not urgent — address in current sprint |
| `P3-Low` | `#0E8A16` | Nice-to-have — schedule when bandwidth permits |

---

## 📦 Type

| Label | Hex Color | Description |
|-------|-----------|-------------|
| `type: bug` | `#D73A4A` | Something isn't working as expected |
| `type: feature` | `#0075CA` | New functionality or capability |
| `type: enhancement` | `#A2EEEF` | Improvement to existing functionality |
| `type: documentation` | `#0075CA` | Documentation additions or improvements |
| `type: refactor` | `#D4C5F9` | Code restructuring without behavior change |
| `type: security` | `#B60205` | Security vulnerability or hardening |
| `type: performance` | `#F9D0C4` | Performance optimization or regression |

---

## 🧩 Component

| Label | Hex Color | Description |
|-------|-----------|-------------|
| `component: agents` | `#1D76DB` | AI agents, orchestration, and agent configs |
| `component: docs` | `#0075CA` | Documentation files and guides |
| `component: schemas` | `#5319E7` | JSON schemas, data contracts, and validation |
| `component: prompts` | `#BFDADC` | Prompt templates and engineering |
| `component: config` | `#C2E0C6` | Configuration files and environment setup |
| `component: ci-cd` | `#EDEDED` | GitHub Actions, workflows, and pipelines |
| `component: templates` | `#FEF2C0` | Reusable templates and boilerplate |
| `component: validators` | `#F9D0C4` | Input/output validation logic |
| `component: integrations` | `#D4C5F9` | Third-party integrations and connectors |
| `component: content-pipeline` | `#C5DEF5` | Content ingestion, processing, and delivery |

---

## 🚦 Status

| Label | Hex Color | Description |
|-------|-----------|-------------|
| `status: needs-triage` | `#E4E669` | Newly opened — awaiting prioritization |
| `status: in-progress` | `#0E8A16` | Actively being worked on |
| `status: blocked` | `#B60205` | Blocked by dependency or external factor |
| `status: needs-review` | `#FBCA04` | Implementation done — awaiting review |
| `status: ready-to-merge` | `#0E8A16` | Approved and ready to merge |

---

## 🎯 Product

| Label | Hex Color | Description |
|-------|-----------|-------------|
| `product: portal` | `#006B75` | Padhaku Portal (main web platform) |
| `product: juniors` | `#1D76DB` | Padhaku Juniors (K-8 education) |
| `product: competitive` | `#D93F0B` | Padhaku Competitive (exam preparation) |
| `product: government` | `#0075CA` | Padhaku Government (govt. exam prep) |
| `product: ai-tutor` | `#5319E7` | Padhaku AI Tutor (personalized tutoring) |
| `product: mobile` | `#C5DEF5` | Padhaku Mobile (iOS/Android apps) |

---

## Usage Guidelines

1. **Every issue** must have at least one **Priority** and one **Type** label.
2. Add **Component** labels to route issues to the correct team.
3. Use **Status** labels to reflect current workflow state.
4. Apply **Product** labels when the issue is specific to a product vertical.
5. Labels are additive — apply all that are relevant.
