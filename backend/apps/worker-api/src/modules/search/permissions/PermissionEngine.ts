import type { AuthPrincipal } from '../../../auth/types/auth.types';
import type { ISearchResult } from '../interfaces/ISearchResult';
import { PermissionConfiguration } from './PermissionConfiguration';
import type { PermissionEvaluator } from './PermissionEvaluator';
import { PermissionFactory } from './PermissionFactory';
import type { PermissionContext } from './PermissionContext';
import { PermissionDecision } from './PermissionDecision';
import { Logger, type LoggerService } from '../../../lib/logger/logger.service';

/**
 * Enterprise Search Permission Engine evaluating result visibility.
 */
export class PermissionEngine {
  constructor(
    private readonly config: PermissionConfiguration = new PermissionConfiguration(),
    private readonly logger: LoggerService = Logger,
    private readonly evaluator: PermissionEvaluator = PermissionFactory.createEvaluator(),
  ) {}

  /**
   * Evaluates if a search query execution or specific document match is authorized.
   * Leverages AuthPrincipal metadata and policy evaluation engine.
   */
  public async authorizeSearch(
    principal: AuthPrincipal,
    entityType: string,
    payload?: Record<string, unknown>,
  ): Promise<boolean> {
    if (!principal) return false;

    // Direct bypass for pre-authorization query check if it's general search query level
    if (entityType === 'search_query') {
      const role = (principal.roles && principal.roles[0]) || 'guest';
      // Guest or missing role checks can fail general search if required
      if (role.toLowerCase() === 'guest') {
        const platform = (payload?.platform as string) || 'padhaku_default';
        // Let configuration decide or allow by default
        return true;
      }
      return true;
    }

    const mockResult: ISearchResult = {
      id: (payload?.id || payload?.documentId || 'mock_doc') as string,
      title: (payload?.title || '') as string,
      score: 1.0,
      entityType,
      payload: payload || {},
    };

    return this.authorizeResult(mockResult, principal);
  }

  /**
   * Evaluates if a search result document is visible to the authenticated principal.
   * Compiles principal fields to PermissionContext and delegates checks to policies.
   */
  public async authorizeResult(
    result: ISearchResult,
    principal: AuthPrincipal,
  ): Promise<boolean> {
    if (!principal) return false;

    // 1. Resolve role (default to 'guest')
    const role = (principal.roles && principal.roles[0]) || (principal as any).role || 'guest';

    // 2. Assemble context metadata from principal
    const principalCustom = principal as any;
    const context: PermissionContext = {
      userId: principal.userId,
      role: role,
      platform: principalCustom.platform || 'padhaku_default',
      organization: principalCustom.organizationId || principalCustom.organization,
      university: principalCustom.universityId || principalCustom.university,
      college: principalCustom.collegeId || principalCustom.college,
      department: principalCustom.departmentId || principalCustom.department,
      branch: principalCustom.branchId || principalCustom.branch,
      semester: principalCustom.semester,
      permissions: principal.permissions || [],
      configuration: this.config,
      tenantId: principalCustom.tenantId,
    };

    // 3. Delegate to evaluator pipeline
    const decision = this.evaluator.evaluate(result, context);

    this.logger.info('PermissionEngine evaluation completed', {
      documentId: result.id,
      userId: context.userId,
      role: context.role,
      decision,
    });

    return decision === PermissionDecision.ALLOW;
  }
}
