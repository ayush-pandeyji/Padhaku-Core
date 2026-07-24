/**
 * Enum of authorization decisions.
 */
export enum PermissionDecision {
  ALLOW = 'allow',
  DENY = 'deny',
  PARTIAL = 'partial',
  REQUIRES_AUTH = 'requires_auth',
  REQUIRES_ROLE = 'requires_role',

  // Future security extensions
  REQUIRES_MFA = 'requires_mfa',
}
