// src/admin/controllers/admin.controller.ts
import type { Context } from 'hono';
import { sendSuccess } from '../../utils/response.utils';
import { WorkflowEngine } from '../../modules/workflow/WorkflowEngine';
import { automationTemplates } from '../../modules/workflow/templates/automations';

export class AdminController {
  /**
   * Run a custom workflow manually from the admin panel designer.
   */
  public runWorkflow = async (c: Context): Promise<Response> => {
    const body = c.get('body') as {
      trigger: string;
      condition?: string;
      action: string;
    };

    const engine = new WorkflowEngine(c.env);

    // Mock build a workflow definition based on designer inputs
    const dummyWorkflow = {
      id: `wf-custom-${Date.now()}`,
      name: 'Custom Admin Designer Pipeline',
      trigger: body.trigger as any,
      conditions:
        body.condition && body.condition !== 'all'
          ? [{ field: 'subject', operator: 'equals' as const, value: 'Computer Science' }]
          : [],
      actions: [{ type: body.action as any }],
    };

    // Run execution with dummy matching context
    const executionContext = {
      subject: 'Computer Science',
      category: 'tech',
    };

    const result = await engine.execute(dummyWorkflow, executionContext);

    return sendSuccess(
      c,
      {
        log: result.logs.join('\n'),
        cost: result.costEstimate,
        status: result.status,
      },
      200,
    );
  };

  /**
   * Get overall overview monitoring statistics.
   */
  public getOverviewStats = async (c: Context): Promise<Response> => {
    const stats = {
      activeStudents: 1540,
      activeTeachers: 300,
      aiRequests24h: 4820,
      cost24h: 124.5,
      cacheHitRate: 84.2,
      latencyMs: 12,
      errorRate: 0.02,
    };
    return sendSuccess(c, stats, 200);
  };

  /**
   * Get a list of automation templates.
   */
  public getTemplates = async (c: Context): Promise<Response> => {
    return sendSuccess(c, { templates: Object.values(automationTemplates) }, 200);
  };
}
