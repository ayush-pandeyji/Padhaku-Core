import { describe, expect, it } from 'vitest';
import { PermissionEngine } from '../permissions/PermissionEngine';

/**
 * Unit tests for PermissionEngine.
 *
 * TODO: Add RBAC and tenant ownership constraint tests in Sprint 2.
 */
describe('PermissionEngine', () => {
  const engine = new PermissionEngine();
  const mockPrincipal = { userId: 'usr_test', role: 'teacher' };

  it('should authorize search by default (stub)', async () => {
    const allowed = await engine.authorizeSearch(
      mockPrincipal as never,
      'note',
      { ownerId: 'usr_test' },
    );
    expect(allowed).toBe(true);
  });

  // TODO: Add tests for unauthorised access scenarios in Sprint 2
});
