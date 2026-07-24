// tests/unit/student/workspace.test.ts
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { student } from '../../../src/student/routes/student.routes';
import { workspaceHtml } from '../../../src/student/templates/workspace.template';

describe('Student AI Workspace', () => {
  it('should export the workspaceHtml template', () => {
    expect(workspaceHtml).toBeDefined();
    expect(workspaceHtml).toContain('Padhaku AI');
    expect(workspaceHtml).toContain('switchView');
  });

  it('should register and serve the workspace route', async () => {
    const app = new Hono();
    app.route('/student', student);

    const res = await app.request('/student/workspace');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/html');
    
    const body = await res.text();
    expect(body).toContain('Padhaku AI');
  });
});
