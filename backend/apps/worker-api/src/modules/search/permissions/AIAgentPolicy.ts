import type { PermissionPolicy } from './PermissionPolicy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Policy governing search permissions for AI Agents.
 */
export class AIAgentPolicy implements PermissionPolicy {
  public readonly name = 'AIAgentPolicy';

  public supports(role: string): boolean {
    return role.toLowerCase() === 'ai_agent' || role.toLowerCase() === 'ai agent';
  }

  public evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision {
    const payload = result.payload || {};

    // 1. AI Agents can only view approved / published content
    const status = String(payload.status || '').toLowerCase();
    if (status !== 'published' && status !== 'approved') {
      return PermissionDecision.DENY;
    }

    // 2. Limit visibility
    const visibility = String(payload.visibility || 'public').toLowerCase();
    if (visibility === 'private') {
      return PermissionDecision.DENY;
    }

    // 3. Configurable platform scope checks
    if (payload.platformId && payload.platformId !== context.platform) {
      return PermissionDecision.DENY;
    }

    return PermissionDecision.ALLOW;
  }
}
