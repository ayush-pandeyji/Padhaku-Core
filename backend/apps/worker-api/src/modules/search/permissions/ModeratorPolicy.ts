import type { PermissionPolicy } from './PermissionPolicy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Policy governing search permissions for Moderators.
 */
export class ModeratorPolicy implements PermissionPolicy {
  public readonly name = 'ModeratorPolicy';

  public supports(role: string): boolean {
    const lowerRole = role.toLowerCase();
    return (
      lowerRole === 'moderator' ||
      lowerRole === 'content_reviewer' ||
      lowerRole === 'content reviewer'
    );
  }

  public evaluate(result: ISearchResult, _context: PermissionContext): PermissionDecision {
    const payload = result.payload || {};
    const status = String(payload.status || '').toLowerCase();

    // 1. Moderators can see review queue, pending, approved, and published content
    if (status === 'deleted') {
      return PermissionDecision.DENY;
    }

    return PermissionDecision.ALLOW;
  }
}
