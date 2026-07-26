import { describe, expect, it } from 'vitest';
import { PermissionEngine } from '../permissions/PermissionEngine';

/**
 * Unit tests for PermissionEngine.
 */
describe('PermissionEngine', () => {
  const engine = new PermissionEngine();

  it('should authorize admin role unconditionally', async () => {
    const principal = { userId: 'admin_1', roles: ['admin'] };
    const allowed = await engine.authorizeSearch(
      principal as any,
      'note',
      { ownerId: 'usr_other', status: 'draft', visibility: 'private' },
    );
    expect(allowed).toBe(true);
  });

  it('should authorize student owning the document', async () => {
    const principal = { userId: 'student_1', roles: ['student'] };
    const allowed = await engine.authorizeSearch(
      principal as any,
      'note',
      { ownerId: 'student_1', status: 'draft' },
    );
    expect(allowed).toBe(true);
  });

  it('should deny student from viewing private documents owned by others', async () => {
    const principal = { userId: 'student_1', roles: ['student'] };
    const allowed = await engine.authorizeSearch(
      principal as any,
      'note',
      { ownerId: 'student_other', visibility: 'private' },
    );
    expect(allowed).toBe(false);
  });

  it('should deny student from viewing draft documents owned by others', async () => {
    const principal = { userId: 'student_1', roles: ['student'] };
    const allowed = await engine.authorizeSearch(
      principal as any,
      'note',
      { ownerId: 'student_other', status: 'draft' },
    );
    expect(allowed).toBe(false);
  });

  it('should deny guest/unauthenticated access when role is guest', async () => {
    const principal = { userId: 'guest_1', roles: ['guest'] };
    const allowed = await engine.authorizeResult(
      {
        id: 'doc_1',
        score: 1.0,
        entityType: 'note',
        title: 'Note',
        payload: { visibility: 'private' }
      },
      principal as any
    );
    expect(allowed).toBe(false);
  });
});
