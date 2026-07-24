import type { PermissionPolicy } from './PermissionPolicy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Placeholder policy for future Organization Administrator scopes.
 */
export class FutureOrganizationPolicy implements PermissionPolicy {
  public readonly name = 'FutureOrganizationPolicy';

  public supports(role: string): boolean {
    return role.toLowerCase() === 'future_org_admin' || role.toLowerCase() === 'organization_admin';
  }

  public evaluate(_result: ISearchResult, _context: PermissionContext): PermissionDecision {
    return PermissionDecision.ALLOW;
  }
}

/**
 * Placeholder policy for future Platform Administrator scopes.
 */
export class FuturePlatformPolicy implements PermissionPolicy {
  public readonly name = 'FuturePlatformPolicy';

  public supports(role: string): boolean {
    return role.toLowerCase() === 'platform_admin';
  }

  public evaluate(_result: ISearchResult, _context: PermissionContext): PermissionDecision {
    return PermissionDecision.ALLOW;
  }
}
