import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';
import type { PermissionPolicy } from './PermissionPolicy';
import { type PermissionRule, TenantIsolationRule } from './PermissionRule';

/**
 * Coordinates and executes authorization checks across global security rules and role-specific policies.
 */
export class PermissionEvaluator {
  private readonly globalRules: PermissionRule[] = [
    new TenantIsolationRule(),
  ];

  constructor(private readonly policies: PermissionPolicy[]) {}

  /**
   * Evaluates if access is allowed, denied, or restricted for a search result match.
   */
  public evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision {
    // 1. Evaluate global security checks (Tenant Segregation)
    for (const rule of this.globalRules) {
      const decision = rule.evaluate(result, context);
      if (decision === PermissionDecision.DENY) {
        return PermissionDecision.DENY;
      }
    }

    // 2. Resolve matching policy from the registry
    const policy = this.policies.find((p) => p.supports(context.role));
    if (!policy) {
      return PermissionDecision.DENY;
    }

    // 3. Run policy evaluation
    return policy.evaluate(result, context);
  }
}
