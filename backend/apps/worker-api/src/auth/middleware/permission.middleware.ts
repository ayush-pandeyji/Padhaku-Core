import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../../types/env.types';
import { AuthorizationError } from '../../types/errors.types';

/**
 * Granular Permission-Based Access Control middleware factory.
 * Restricts endpoint access to users possessing ALL required permission scopes.
 */
export const requirePermission = (...requiredPermissions: string[]) => {
  return createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(async (c, next) => {
    const principal = c.get('principal');

    if (!principal) {
      throw new AuthorizationError(
        'Authentication principal context is missing.',
        'UNAUTHENTICATED',
        401,
      );
    }

    const userPermissions = principal.permissions || [];
    const hasAllPermissions = requiredPermissions.every((perm) => userPermissions.includes(perm));

    if (!hasAllPermissions) {
      throw new AuthorizationError(
        `Access denied. Requires permission scopes: [${requiredPermissions.join(', ')}].`,
        'INSUFFICIENT_PERMISSION_SCOPES',
        403,
      );
    }

    await next();
  });
};
