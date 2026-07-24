// tests/unit/admin/admin.test.ts
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { admin } from '../../../src/admin/routes/admin.routes';
import { workspaceHtml } from '../../../src/admin/templates/workspace.template';

describe('Admin Control Center Unit Tests', () => {
  it('should serve HTML at the admin workspace path', async () => {
    const app = new Hono();
    app.route('/admin', admin);

    const res = await app.request('/admin/workspace');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/html');

    const body = await res.text();
    expect(body).toContain('Padhaku Console');
    expect(body).toContain('Workflow Designer');
  });

  it('should return overview statistics', async () => {
    const app = new Hono();
    app.route('/admin', admin);

    const res = await app.request('/admin/stats');
    expect(res.status).toBe(200);
    
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.activeStudents).toBe(1540);
  });

  it('should return list of automation templates', async () => {
    const app = new Hono();
    app.route('/admin', admin);

    const res = await app.request('/admin/templates');
    expect(res.status).toBe(200);
    
    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.templates).toBeDefined();
    expect(data.data.templates.length).toBeGreaterThan(0);
  });
});
