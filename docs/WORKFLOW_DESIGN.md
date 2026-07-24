# Workflow Designer Developer Guide

This document describes how to extend and customize the visual flow editor blocks.

---

## 1. Defining New Nodes

To register a new Trigger, Condition, or Action, update [workflow.types.ts](file:///a:/GitHub/Padhaku-Core/backend/apps/worker-api/src/modules/workflow/types/workflow.types.ts):

### A. Register Action Types
Add the string literal to `ActionType`:
```typescript
export type ActionType = 
  | 'generate_notes'
  | 'generate_quiz'
  // Add new Action types here:
  | 'generate_viva_questions';
```

### B. Register Action Runner
Update the switch block in `runAction()` inside [WorkflowEngine.ts](file:///a:/GitHub/Padhaku-Core/backend/apps/worker-api/src/modules/workflow/WorkflowEngine.ts):
```typescript
case 'generate_viva_questions': {
  logEntry.logs.push('Generating Viva questions...');
  // Call AI modules...
  break;
}
```

---

## 2. Holiday Skip Policy Configurations

Schedules bypass execution automatically on defined dates listed inside `publicHolidays` in [WorkflowScheduler.ts](file:///a:/GitHub/Padhaku-Core/backend/apps/worker-api/src/modules/workflow/WorkflowScheduler.ts). Add national/university calendar dates to this listing to skip automated system updates.
