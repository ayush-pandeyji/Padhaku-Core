import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';

/**
 * Standard rule interface for granular search permission evaluations.
 */
export interface PermissionRule {
  name: string;
  evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision;
}

/**
 * Rule enforcing tenant segregation across multi-tenant scopes.
 */
export class TenantIsolationRule implements PermissionRule {
  public readonly name = 'TenantIsolationRule';

  public evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision {
    if (context.configuration.enforceStrictTenantIsolation) {
      const payload = result.payload || {};
      const documentTenantId = payload.tenantId;
      if (documentTenantId && context.tenantId && documentTenantId !== context.tenantId) {
        return PermissionDecision.DENY;
      }
    }
    return PermissionDecision.ALLOW;
  }
}
