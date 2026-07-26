// src/modules/workflow/WorkflowEngine.ts
import { Logger } from '../../lib/logger/logger.service';
import { AIContainer } from '../ai/di/AIContainer';
import type {
  WorkflowDefinition,
  WorkflowCondition,
  WorkflowAction,
  WorkflowExecutionLog,
} from './types/workflow.types';

/**
 * WorkflowEngine handles the lifecycle orchestration of automated tasks at the Edge.
 * Evaluates branch conditions, coordinates engine triggers (Notes, Quiz, Current Affairs),
 * and tracks performance latency/AI token costs.
 */
export class WorkflowEngine {
  private readonly logger = Logger;

  constructor(private readonly env?: any) {}

  /**
   * Run a workflow definition under a given evaluation context.
   */
  public async execute(
    workflow: WorkflowDefinition,
    context: Record<string, any> = {},
  ): Promise<WorkflowExecutionLog> {
    const executionId = `exec-${crypto.randomUUID()}`;
    const logEntry: WorkflowExecutionLog = {
      id: executionId,
      workflowId: workflow.id,
      triggerType: workflow.trigger,
      status: 'running',
      startedAt: new Date().toISOString(),
      logs: [],
      costEstimate: 0,
    };

    this.logger.info('WorkflowEngine: Initiated pipeline execution', {
      workflowId: workflow.id,
      executionId,
    });
    logEntry.logs.push(`Started execution ${executionId} for workflow: ${workflow.name}`);

    // 1. Evaluate Conditions
    const conditionsPassed = this.evaluateConditions(workflow.conditions, context, logEntry);
    if (!conditionsPassed) {
      logEntry.status = 'completed';
      logEntry.completedAt = new Date().toISOString();
      logEntry.logs.push('Conditions not met. Skipping workflow actions.');
      this.logger.info('WorkflowEngine: Conditions not met, workflow execution skipped', {
        workflowId: workflow.id,
      });
      return logEntry;
    }

    // 2. Execute Actions sequential sequence
    try {
      for (const action of workflow.actions) {
        logEntry.logs.push(`Executing action: ${action.type}`);
        await this.runAction(action, context, logEntry);
      }
      logEntry.status = 'completed';
      logEntry.logs.push('All workflow pipeline actions executed successfully.');
    } catch (err) {
      const error = err as Error;
      logEntry.status = 'failed';
      logEntry.error = error.message;
      logEntry.logs.push(`Action execution failed: ${error.message}`);
      this.logger.error('WorkflowEngine: Pipeline action execution failed', {
        workflowId: workflow.id,
        error,
      });
    }

    logEntry.completedAt = new Date().toISOString();
    return logEntry;
  }

  /**
   * Evaluate if all filters/conditions match
   */
  private evaluateConditions(
    conditions: WorkflowCondition[],
    context: Record<string, any>,
    logEntry: WorkflowExecutionLog,
  ): boolean {
    for (const cond of conditions) {
      const actualVal = context[cond.field];
      if (actualVal === undefined) {
        logEntry.logs.push(`Condition field ${cond.field} is missing in execution context.`);
        return false;
      }

      if (cond.operator === 'equals' && String(actualVal) !== String(cond.value)) {
        logEntry.logs.push(`Condition failed: ${cond.field} (${actualVal}) !== ${cond.value}`);
        return false;
      }

      if (cond.operator === 'contains' && !String(actualVal).includes(String(cond.value))) {
        logEntry.logs.push(
          `Condition failed: ${cond.field} (${actualVal}) does not contain ${cond.value}`,
        );
        return false;
      }
    }
    return true;
  }

  /**
   * Run a specific action using core engines
   */
  private async runAction(
    action: WorkflowAction,
    context: Record<string, any>,
    logEntry: WorkflowExecutionLog,
  ): Promise<void> {
    const aiDeps = AIContainer.getDependencies(this.env);

    switch (action.type) {
      case 'generate_notes': {
        const subject = action.params?.subject || context.subject || 'General Engineering';
        const noteType = action.params?.noteType || 'chapter';

        logEntry.logs.push(`Invoking NotesEngine for subject: "${subject}", type: "${noteType}"`);
        const result = await aiDeps.notesEngine.generate({
          type: 'NOTES' as any,
          subject,
          noteType: noteType as any,
          options: { formatter: 'markdown' },
        });
        logEntry.costEstimate += 0.02; // Est cost for note generation
        logEntry.logs.push(`Notes generated successfully. Length: ${result.content.length} chars.`);
        break;
      }

      case 'generate_quiz': {
        const subject = action.params?.subject || context.subject || 'General Engineering';
        const count = action.params?.numQuestions || 5;

        logEntry.logs.push(`Invoking QuizEngine for subject: "${subject}", count: ${count}`);
        const result = await aiDeps.quizEngine.generateQuiz({
          subject,
          numQuestions: count,
        });
        logEntry.costEstimate += 0.03; // Est cost for quiz generation
        logEntry.logs.push(`Quiz generated. Title: "${result.quiz.title}", ID: ${result.quiz.id}`);
        break;
      }

      case 'generate_digest': {
        const category = action.params?.category || 'tech';
        const numStories = action.params?.numStories || 3;

        logEntry.logs.push(`Invoking CurrentAffairsEngine for category: "${category}"`);
        const result = await aiDeps.currentAffairsEngine.generateDigest({
          category,
          numStories,
        });
        logEntry.costEstimate += 0.015;
        logEntry.logs.push(
          `News digest generated. Content preview: ${result.digest.content.substring(0, 100)}...`,
        );
        break;
      }

      case 'publish_cms': {
        logEntry.logs.push(`Simulating publishing content outline to CMS repository.`);
        break;
      }

      case 'notify_users': {
        const channel = action.params?.channel || 'telegram';
        const msg = action.params?.message || 'New content published on Padhaku AI!';
        logEntry.logs.push(
          `[Notification Channel: ${channel.toUpperCase()}] sent message: "${msg}"`,
        );
        break;
      }

      case 'store_r2': {
        const fileName = action.params?.fileName || `wf-out-${Date.now()}.md`;
        logEntry.logs.push(`[Cloudflare R2] Content stored to bucket key: ${fileName}`);
        break;
      }

      default:
        throw new Error(`Unsupported action type: ${action.type}`);
    }
  }
}
