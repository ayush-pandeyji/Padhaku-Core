// src/admin/routes/admin.routes.ts
import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { requireRole } from '../../auth/middleware/role.middleware';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { AdminController } from '../controllers/admin.controller';
import { runWorkflowSchema } from '../validators/admin.validators';
import { workspaceHtml } from '../templates/workspace.template';

const admin = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const ctrl = new AdminController();

// Optional authorization checks for APIs
admin.post('/workflow/run', validate({ body: runWorkflowSchema }), ctrl.runWorkflow);

// System overview — live D1 KPIs (primary route)
admin.get('/system-overview', ctrl.getSystemOverview);

// Legacy alias for backward compatibility
admin.get('/stats', ctrl.getOverviewStats);
admin.get('/templates', ctrl.getTemplates);

// Workspace layout serves HTML
admin.get('/workspace', (c) => c.html(workspaceHtml));

export { admin };
