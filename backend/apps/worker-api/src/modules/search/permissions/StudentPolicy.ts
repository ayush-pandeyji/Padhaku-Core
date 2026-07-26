import type { PermissionPolicy } from './PermissionPolicy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Policy governing search permissions for Students.
 */
export class StudentPolicy implements PermissionPolicy {
  public readonly name = 'StudentPolicy';

  public supports(role: string): boolean {
    return role.toLowerCase() === 'student';
  }

  public evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision {
    const payload = result.payload || {};
    const ownerId = payload.ownerId || payload.userId || payload.createdBy;
    const isOwner = ownerId !== undefined && String(ownerId) === context.userId;

    // 1. Ownership exception (owners can view their own content regardless of publication status)
    if (isOwner) {
      return PermissionDecision.ALLOW;
    }

    // 2. Draft/Archived/Deleted safety check
    const status = String(payload.status || '').toLowerCase();
    if (
      status === 'draft' ||
      status === 'archived' ||
      status === 'deleted' ||
      status === 'pending'
    ) {
      return PermissionDecision.DENY;
    }

    // 3. Visibility evaluations
    const visibility = String(payload.visibility || 'public').toLowerCase();

    if (visibility === 'private') {
      return PermissionDecision.DENY;
    }

    if (visibility === 'teachers_only') {
      return PermissionDecision.REQUIRES_ROLE;
    }

    // Organization, University, College checks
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

    // Branch/Semester academic alignment checks
    if (visibility === 'branch' && payload.branchId && payload.branchId !== context.branch) {
      return PermissionDecision.DENY;
    }
    if (
      visibility === 'semester' &&
      payload.semester !== undefined &&
      context.semester !== undefined &&
      Number(payload.semester) !== context.semester
    ) {
      return PermissionDecision.DENY;
    }

    return PermissionDecision.ALLOW;
  }
}
