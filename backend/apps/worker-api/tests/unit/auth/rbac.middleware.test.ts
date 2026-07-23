import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { requirePermission } from '../../../src/auth/middleware/permission.middleware';
import { requireRole } from '../../../src/auth/middleware/role.middleware';
import { globalErrorHandler } from '../../../src/middleware/error.middleware';
import type { CustomVariables } from '../../../src/types/env.types';

describe('RBAC Middleware Guards', () => {
  describe('requireRole', () => {
    it('should allow access if principal possesses required role', async () => {
      const app = new Hono<{ Variables: CustomVariables }>();
      app.use('*', (c, next) => {
        c.set('principal', {
          userId: 'usr-1',
          email: 'admin@padhaku.app',
          roles: ['admin', 'student'],
          permissions: [],
        });
        return next();
      });
      app.get('/admin', requireRole('admin'), (c) => c.text('Admin Panel'));

      const res = await app.request('/admin');
      expect(res.status).toBe(200);
      expect(await res.text()).toBe('Admin Panel');
    });

    it('should block access if principal lacks required role', async () => {
      const app = new Hono<{ Variables: CustomVariables }>();
      app.onError(globalErrorHandler);
      app.use('*', (c, next) => {
        c.set('principal', {
          userId: 'usr-2',
          email: 'student@padhaku.app',
          roles: ['student'],
          permissions: [],
        });
        return next();
      });
      app.get('/admin', requireRole('admin'), (c) => c.text('Admin Panel'));

      const res = await app.request('/admin');
      expect(res.status).toBe(403);
    });
  });

  describe('requirePermission', () => {
    it('should allow access if principal possesses all required permissions', async () => {
      const app = new Hono<{ Variables: CustomVariables }>();
      app.use('*', (c, next) => {
        c.set('principal', {
          userId: 'usr-1',
          email: 'teacher@padhaku.app',
          roles: ['teacher'],
          permissions: ['quiz:read', 'quiz:write'],
        });
        return next();
      });
      app.post('/quiz', requirePermission('quiz:read', 'quiz:write'), (c) =>
        c.text('Quiz Created'),
      );

      const res = await app.request('/quiz', { method: 'POST' });
      expect(res.status).toBe(200);
      expect(await res.text()).toBe('Quiz Created');
    });

    it('should block access if principal is missing any required permission', async () => {
      const app = new Hono<{ Variables: CustomVariables }>();
      app.onError(globalErrorHandler);
      app.use('*', (c, next) => {
        c.set('principal', {
          userId: 'usr-1',
          email: 'student@padhaku.app',
          roles: ['student'],
          permissions: ['quiz:read'], // missing quiz:write
        });
        return next();
      });
      app.post('/quiz', requirePermission('quiz:read', 'quiz:write'), (c) =>
        c.text('Quiz Created'),
      );

      const res = await app.request('/quiz', { method: 'POST' });
      expect(res.status).toBe(403);
    });
  });
});
