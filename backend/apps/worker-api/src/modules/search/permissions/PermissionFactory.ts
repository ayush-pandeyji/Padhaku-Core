import { StudentPolicy } from './StudentPolicy';
import { TeacherPolicy } from './TeacherPolicy';
import { AdminPolicy } from './AdminPolicy';
import { AIAgentPolicy } from './AIAgentPolicy';
import { ModeratorPolicy } from './ModeratorPolicy';
import { FutureOrganizationPolicy, FuturePlatformPolicy } from './FuturePolicies';
import { PermissionEvaluator } from './PermissionEvaluator';
import type { PermissionPolicy } from './PermissionPolicy';

/**
 * Factory and registry initializing policies and resolving PermissionEvaluators.
 */
export class PermissionFactory {
  private static readonly policies: PermissionPolicy[] = [
    new StudentPolicy(),
    new TeacherPolicy(),
    new AdminPolicy(),
    new AIAgentPolicy(),
    new ModeratorPolicy(),
    new FutureOrganizationPolicy(),
    new FuturePlatformPolicy(),
  ];

  /**
   * Generates a PermissionEvaluator instance pre-loaded with policies.
   */
  public static createEvaluator(customPolicies?: PermissionPolicy[]): PermissionEvaluator {
    const list = customPolicies && customPolicies.length > 0 ? customPolicies : this.policies;
    return new PermissionEvaluator(list);
  }
}
