import type { ISearchResult } from '../interfaces/ISearchResult';
import type { PermissionContext } from './PermissionContext';
import type { PermissionDecision } from './PermissionDecision';

/**
 * Pluggable security policy interface evaluating access permissions based on role.
 */
export interface PermissionPolicy {
  name: string;
  supports(role: string): boolean;
  evaluate(result: ISearchResult, context: PermissionContext): PermissionDecision;
}
