import type { PermissionPolicy } from './PermissionPolicy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Policy granting full search permissions to Administrators and Super Admins.
 */
export class AdminPolicy implements PermissionPolicy {
  public readonly name = 'AdminPolicy';

  public supports(role: string): boolean {
    const lowerRole = role.toLowerCase();
    return (
      lowerRole === 'admin' ||
      lowerRole === 'super_admin' ||
      lowerRole === 'super admin' ||
      lowerRole === 'system'
    );
  }

  public evaluate(_result: ISearchResult, _context: PermissionContext): PermissionDecision {
    // Complete/Full access
    return PermissionDecision.ALLOW;
  }
}
