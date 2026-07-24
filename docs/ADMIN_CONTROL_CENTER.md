# Enterprise Admin AI Control Center (Console)

This document details the layout, routing interfaces, access control mappings, and monitoring hooks in the **Enterprise Admin AI Control Center**.

---

## 1. Directory Structure

```
src/admin/
 ├── controllers/
 │    └── admin.controller.ts        # Handlers for system stats and run execution
 ├── routes/
 │    └── admin.routes.ts            # Hono Sub-router registration
 ├── templates/
 │    └── workspace.template.ts      # HTML5 glassmorphic control layout
 └── validators/
      └── admin.validators.ts        # Input body schemas
```

---

## 2. API Endpoints Reference

### Get System Overview Statistics
- **Route**: `GET /api/v1/admin/stats`
- **Controller**: `getOverviewStats`
- **Output DTO**:
```json
{
  "success": true,
  "data": {
    "activeStudents": 1540,
    "activeTeachers": 300,
    "aiRequests24h": 4820,
    "cost24h": 124.50,
    "cacheHitRate": 84.2,
    "latencyMs": 12,
    "errorRate": 0.02
  }
}
```

### Trigger Custom Workflow Pipeline
- **Route**: `POST /api/v1/admin/workflow/run`
- **Controller**: `runWorkflow`
- **Validator**: `runWorkflowSchema`
- **Input Parameters**:
```json
{
  "trigger": "manual",
  "condition": "all",
  "action": "generate_digest"
}
```

---

## 3. UI Navigation Map

```
Admin Workspace Console (/v1/admin/workspace)
 ├── System Overview (D1/R2/KV Storage driver diagnostics, hit rate, errors)
 ├── Workflow Designer (Drag-drop trigger conditions to generate notes/quizzes)
 ├── AI Control Center (Gateway provider priority lists, LLM weights, prompt rollback)
 ├── Content Review (Pedagogical quality assurance board & approve/reject)
 ├── User Manager (Department listing, verification status & suspensions)
 └── Monitoring (Latency indicators, CPU times, queue backlog graphs)
```
