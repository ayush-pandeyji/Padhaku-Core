import type { PermissionPolicy } from './PermissionPolicy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Policy governing search permissions for Teachers.
 */
export class TeacherPolicy implements PermissionPolicy {
  public readonly name = 'TeacherPolicy';

  public supports(role: string): boolean {
    return role.toLowerCase() === 'teacher';
  }

  public evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision {
    const payload = result.payload || {};
    const ownerId = payload.ownerId || payload.userId || payload.createdBy;
    const isOwner = ownerId !== undefined && String(ownerId) === context.userId;

    // 1. Ownership exception (Teachers can see their own drafts, notes, assignments, quizzes)
    if (isOwner) {
      return PermissionDecision.ALLOW;
    }

    // 2. Publication status check for other content
    const status = String(payload.status || '').toLowerCase();
    if (status === 'draft' || status === 'deleted' || status === 'pending') {
      return PermissionDecision.DENY;
    }

    // 3. Visibility evaluations
    const visibility = String(payload.visibility || 'public').toLowerCase();

    if (visibility === 'private') {
      return PermissionDecision.DENY;
    }

    if (visibility === 'students_only') {
      // Teachers are allowed to view students_only material
      return PermissionDecision.ALLOW;
    }

    // Tenant / Organization scope checks
    if (
      visibility === 'organization' &&
      payload.organizationId &&
      payload.organizationId !== context.organization
    ) {
      return PermissionDecision.DENY;
    }
    if (
      visibility === 'university' &&
      payload.universityId &&
      payload.universityId !== context.university
    ) {
      return PermissionDecision.DENY;
    }
    if (visibility === 'college' && payload.collegeId && payload.collegeId !== context.college) {
      return PermissionDecision.DENY;
    }

    return PermissionDecision.ALLOW;
  }
}
