// src/modules/workflow/types/workflow.types.ts

export type TriggerType =
  | 'cron'
  | 'webhook'
  | 'pdf_upload'
  | 'teacher_upload'
  | 'student_action'
  | 'quiz_completion'
  | 'manual';

export type ConditionOperator = 'equals' | 'contains' | 'greater_than' | 'in';

export interface WorkflowCondition {
  field: string; // e.g., 'department', 'semester', 'difficulty'
  operator: ConditionOperator;
  value: string;
}

export type ActionType =
  | 'generate_notes'
  | 'generate_quiz'
  | 'generate_digest'
  | 'generate_social'
  | 'publish_cms'
  | 'notify_users'
  | 'store_r2';

export interface WorkflowAction {
  type: ActionType;
  params?: Record<string, any>;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  trigger: TriggerType;
  triggerContext?: string; // e.g., cron expression
  conditions: WorkflowCondition[];
  actions: WorkflowAction[];
  retryCount?: number;
  delaySeconds?: number;
}

export interface WorkflowExecutionLog {
  id: string;
  workflowId: string;
  triggerType: TriggerType;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  logs: string[];
  costEstimate: number;
  error?: string;
}
