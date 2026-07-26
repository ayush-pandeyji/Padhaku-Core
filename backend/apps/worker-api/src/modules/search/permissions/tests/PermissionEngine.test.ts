import { describe, expect, it } from 'vitest';
import { PermissionEngine } from '../PermissionEngine';
import { PermissionConfiguration } from '../PermissionConfiguration';
import { PermissionFactory } from '../PermissionFactory';
import { PermissionDecision } from '../PermissionDecision';
import { StudentPolicy } from '../StudentPolicy';
import { TeacherPolicy } from '../TeacherPolicy';
import { AdminPolicy } from '../AdminPolicy';
import { AIAgentPolicy } from '../AIAgentPolicy';
import { ModeratorPolicy } from '../ModeratorPolicy';
import { FutureOrganizationPolicy, FuturePlatformPolicy } from '../FuturePolicies';
import type { ISearchResult } from '../../interfaces/ISearchResult';
import type { AuthPrincipal } from '../../../../auth/types/auth.types';

describe('PermissionEngine & Policy System', () => {
  const dummyDocument: ISearchResult = {
    id: 'doc_1',
    title: 'Introduction to Calculus',
    score: 1.0,
    entityType: 'note',
    payload: {
      ownerId: 'teacher_101',
      status: 'published',
      visibility: 'public',
      tenantId: 'tenant_default',
    },
  };

  it('verifies StudentPolicy visibility and draft constraints', () => {
    const policy = new StudentPolicy();
    const config = new PermissionConfiguration();
    const context = {
      userId: 'student_123',
      role: 'student',
      platform: 'platform_default',
      permissions: [],
      configuration: config,
    };

    // 1. Students can see published public content
    expect(policy.evaluate(dummyDocument, context)).toBe(PermissionDecision.ALLOW);

    // 2. Students cannot see draft content unless owner
    const draftDoc = { ...dummyDocument, payload: { ...dummyDocument.payload, status: 'draft' } };
    expect(policy.evaluate(draftDoc, context)).toBe(PermissionDecision.DENY);

    // 3. Owner exception
    const ownerContext = { ...context, userId: 'teacher_101' };
    expect(policy.evaluate(draftDoc, ownerContext)).toBe(PermissionDecision.ALLOW);

    // 4. Academic visibility match check
    const semDoc = {
      ...dummyDocument,
      payload: { ...dummyDocument.payload, visibility: 'semester', semester: 4 },
    };
    expect(policy.evaluate(semDoc, { ...context, semester: 3 })).toBe(PermissionDecision.DENY);
    expect(policy.evaluate(semDoc, { ...context, semester: 4 })).toBe(PermissionDecision.ALLOW);
  });

  it('verifies TeacherPolicy ownership capabilities', () => {
    const policy = new TeacherPolicy();
    const config = new PermissionConfiguration();
    const context = {
      userId: 'teacher_101',
      role: 'teacher',
      platform: 'platform_default',
      permissions: [],
      configuration: config,
    };

    // 1. Teachers can see their own drafts
    const draftDoc = { ...dummyDocument, payload: { ...dummyDocument.payload, status: 'draft' } };
    expect(policy.evaluate(draftDoc, context)).toBe(PermissionDecision.ALLOW);

    // 2. Teachers cannot see other teachers drafts
    const strangerContext = { ...context, userId: 'teacher_999' };
    expect(policy.evaluate(draftDoc, strangerContext)).toBe(PermissionDecision.DENY);
  });

  it('verifies AdminPolicy bypasses all visibility/status locks', () => {
    const policy = new AdminPolicy();
    const config = new PermissionConfiguration();
    const context = {
      userId: 'admin_123',
      role: 'admin',
      platform: 'platform_default',
      permissions: [],
      configuration: config,
    };

    const deletedDoc = {
      ...dummyDocument,
      payload: { ...dummyDocument.payload, status: 'deleted', visibility: 'private' },
    };
    expect(policy.evaluate(deletedDoc, context)).toBe(PermissionDecision.ALLOW);
  });

  it('verifies AIAgentPolicy restrictions', () => {
    const policy = new AIAgentPolicy();
    const config = new PermissionConfiguration();
    const context = {
      userId: 'ai_agent_123',
      role: 'ai_agent',
      platform: 'platform_default',
      permissions: [],
      configuration: config,
    };

    // AI Agent can see published/approved content
    expect(policy.evaluate(dummyDocument, context)).toBe(PermissionDecision.ALLOW);

    // AI Agent cannot see unapproved drafts
    const draftDoc = { ...dummyDocument, payload: { ...dummyDocument.payload, status: 'draft' } };
    expect(policy.evaluate(draftDoc, context)).toBe(PermissionDecision.DENY);
  });

  it('verifies ModeratorPolicy check for review queues', () => {
    const policy = new ModeratorPolicy();
    const config = new PermissionConfiguration();
    const context = {
      userId: 'mod_123',
      role: 'moderator',
      platform: 'platform_default',
      permissions: [],
      configuration: config,
    };

    // Moderator can see pending review docs
    const pendingDoc = {
      ...dummyDocument,
      payload: { ...dummyDocument.payload, status: 'pending' },
    };
    expect(policy.evaluate(pendingDoc, context)).toBe(PermissionDecision.ALLOW);

    // Moderator cannot see deleted docs
    const deletedDoc = {
      ...dummyDocument,
      payload: { ...dummyDocument.payload, status: 'deleted' },
    };
    expect(policy.evaluate(deletedDoc, context)).toBe(PermissionDecision.DENY);
  });

  it('evaluates future policies placeholders', () => {
    const orgPolicy = new FutureOrganizationPolicy();
    const platPolicy = new FuturePlatformPolicy();
    expect(orgPolicy.supports('future_org_admin')).toBe(true);
    expect(platPolicy.supports('platform_admin')).toBe(true);
  });

  it('PermissionEngine integrates with AuthPrincipal perfectly', async () => {
    const engine = new PermissionEngine();
    const principal: AuthPrincipal = {
      userId: 'student_123',
      roles: ['student'],
      permissions: [],
    };

    const allowed = await engine.authorizeResult(dummyDocument, principal);
    expect(allowed).toBe(true);
  });
});
