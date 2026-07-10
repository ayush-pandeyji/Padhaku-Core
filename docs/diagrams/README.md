# Architecture Diagrams

> **Padhaku-Core** — Visual architecture reference for the central AI platform of the Padhaku Education Ecosystem.

---

## Overview

This folder contains the authoritative set of architecture diagrams for Padhaku-Core. Each diagram targets a specific layer of the system — from high-level product topology to granular pipeline flows — and is written in [Mermaid](https://mermaid.js.org/) so it renders natively in GitHub, Notion, and any Mermaid-compatible viewer.

All diagrams are kept in sync with the living codebase and reviewed as part of each significant architectural change.

---

## Diagram Index

| # | File | Description |
|---|------|-------------|
| 1 | [system-overview.md](./system-overview.md) | High-level map of Padhaku-Core and all connected products and external services |
| 2 | [agent-architecture.md](./agent-architecture.md) | Hermes orchestrator hierarchy and grouping of all 19+ AI agents |
| 3 | [database-overview.md](./database-overview.md) | Conceptual entity model across Users, Content, Pipeline, and Knowledge domains |
| 4 | [workflow-overview.md](./workflow-overview.md) | Full content lifecycle state machine from request to publication |
| 5 | [review-pipeline.md](./review-pipeline.md) | Human-in-the-loop review process with automated scoring and manual override |
| 6 | [deployment-architecture.md](./deployment-architecture.md) | Cloudflare deployment topology including CI/CD via GitHub Actions |
| 7 | [api-architecture.md](./api-architecture.md) | Internal API request chain from client through middleware to storage |
| 8 | [cloudflare-topology.md](./cloudflare-topology.md) | Complete map of all Cloudflare platform resources (Workers, D1, R2, KV, Pages) |

---

## How to Render Mermaid Diagrams

### GitHub (Recommended)
GitHub renders Mermaid diagrams natively in all Markdown files — no setup required. Simply view any `.md` file in this folder on GitHub and the diagrams will render automatically.

### Mermaid Live Editor
Paste any diagram source into **[mermaid.live](https://mermaid.live)** for instant rendering, editing, and export to PNG/SVG. This is the fastest way to iterate on a diagram without committing.

### VS Code Extension
Install the **[Markdown Preview Mermaid Support](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid)** extension (ID: `bierner.markdown-mermaid`) to preview diagrams directly inside VS Code alongside your edits.

### Obsidian
Obsidian renders Mermaid natively. Copy the `.md` files into your vault and diagrams will render in reading view without any plugin.

### Docusaurus / Mintlify
If this documentation is published via a site generator, enable the Mermaid plugin for your platform. Both Docusaurus and Mintlify support Mermaid out of the box.

---

## Diagram Conventions

| Convention | Rule |
|------------|------|
| **Node IDs** | Short, alphanumeric, no spaces (`CoreAPI`, `D1Prod`) |
| **Node labels** | Quoted when containing special characters: `A["Label (detail)"]` |
| **Direction** | `LR` for topology, `TD` for hierarchies and flows |
| **Colour coding** | Not used — diagrams remain readable in both light and dark modes |
| **Updates** | Diagrams must be updated in the same PR as the architectural change they reflect |

---

## Related Documents

- [Architecture Overview](../architecture/README.md)
- [API Reference](../api/README.md)
- [Agent System](../agents/README.md)
- [Deployment Guide](../deployment/README.md)
- [Database Schema](../database/README.md)

---

*Last reviewed: July 2026 | Maintained by: Padhaku-Core Platform Team*
