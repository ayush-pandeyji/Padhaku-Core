// tests/unit/teacher/workspace.test.ts
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { workspaceHtml } from '../../../src/teacher/templates/workspace.template';

describe('Teacher AI Workspace', () => {
  it('should export the teacher workspaceHtml template', () => {
    expect(workspaceHtml).toBeDefined();
    expect(workspaceHtml).toContain('Padhaku Studio');
    expect(workspaceHtml).toContain('switchView');
  });

  it('should serve the teacher workspace layout template', async () => {
    const app = new Hono();
    app.get('/teacher/workspace', (c) => c.html(workspaceHtml));

    const res = await app.request('/teacher/workspace');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/html');

    const body = await res.text();
    expect(body).toContain('Padhaku Studio');
  });
});
