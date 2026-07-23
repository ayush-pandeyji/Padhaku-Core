import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../../types/env.types';
import { AuthorizationError } from '../../types/errors.types';

/**
 * Role-Based Access Control (RBAC) middleware factory.
 * Restricts endpoint access to users possessing at least one of the specified roles.
 */
export const requireRole = (...allowedRoles: string[]) => {
  return createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(async (c, next) => {
    const principal = c.get('principal');

    if (!principal) {
      throw new AuthorizationError(
        'Authentication principal context is missing.',
        'UNAUTHENTICATED',
        401,
      );
    }

    const userRoles = principal.roles || [];
    const hasRole = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      throw new AuthorizationError(
        `Access denied. Requires one of the following roles: [${allowedRoles.join(', ')}].`,
        'INSUFFICIENT_ROLE_PERMISSIONS',
        403,
      );
    }

    await next();
  });
};
