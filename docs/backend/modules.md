# Module Organization — Padhaku-Core Backend

This document details how Padhaku-Core's codebase is divided into distinct, domain-driven modules, ensuring separation of concerns and preventing dependency cycles.

---

## Domain Boundaries

Padhaku-Core is structured as a **modular monolith** inside Cloudflare Workers. Code is organized around business domains rather than architectural layer folders:

```
src/
  ├── common/               # Shared utilities, global middleware, base types
  ├── modules/
  │     ├── users/          # Authentication, roles, profile management
  │     ├── content/        # Quizzes, notes, assignments schemas and logic
  │     ├── pipeline/       # Hermes orchestration, jobs, review queue
  │     ├── knowledge/      # Curriculums, subjects, topic maps
  │     └── assessment/     # Quiz attempts, submissions, progress tracking
```

---

## Module Layout Template

Every domain module under `src/modules/` follows a standardized layout:

- `index.ts`: The main module entry point. It exports the module's controller/router.
- `routes.ts`: Defines endpoint path trees using Hono sub-routers.
- `controller.ts`: Validates incoming payloads using Zod and maps routes to services.
- `service.ts`: Implements business logic rules and coordinates repositories.
- `repository.ts`: Directly manages data retrieval and mutation operations.
- `types.ts`: Local type and interface definitions.
- `schemas.ts`: Zod validation schemas for input/output payloads.

---

## Inter-Module Communication Rules

To maintain loose coupling and avoid circular references, communication between modules must adhere to the following rules:

### 1. No Repository Cross-Calling
A repository belonging to Module A must **never** be imported or queried by Module B. All database operations must go through the module's public service layer.

- **Bad**: `PipelineService` importing and calling `ContentRepository.update()`.
- **Good**: `PipelineService` calling `ContentService.updateContentStatus()`.

### 2. Dependency Graph Directives
Modules can only import from other modules that sit below them in the dependency hierarchy:

```
  ┌────────────────────────────────────────────────────────┐
  │                   Pipeline Module                      │
  └────────────────────────────────────────────────────────┘
          │                         │                  │
          ▼                         ▼                  ▼
┌────────────────┐        ┌────────────────┐   ┌──────────────┐
│ Content Module │        │  Users Module  │   │  Knowledge   │
└────────────────┘        └────────────────┘   └──────────────┘
          │                                            ▲
          ▼                                            │
┌────────────────────────────────────────────────────────┐
│                   Assessment Module                    │
└────────────────────────────────────────────────────────┘
```

- **Circular Dependency Block**: If Module A imports from Module B, and Module B needs data from Module A, the shared logic must be extracted to a new lower-level module (or `common/`) to break the cycle.

---

## Registration in Main Worker

Each module's router is mounted onto the main Hono application instance in `src/index.ts`:

```typescript
import { Hono } from 'hono';
import { users } from './modules/users';
import { content } from './modules/content';
import { pipeline } from './modules/pipeline';

const app = new Hono();

// Mount domain modules
app.route('/v1/users', users);
app.route('/v1/content', content);
app.route('/v1/pipeline', pipeline);

export default app;
```
