/**
 * Security configurations governing the permission evaluation pipeline.
 */
export class PermissionConfiguration {
  public readonly enforceStrictTenantIsolation: boolean;
  public readonly enforceRoleMatchingPolicy: boolean;

  constructor(env?: Record<string, unknown>) {
    this.enforceStrictTenantIsolation = this.getBool(env, 'ENFORCE_STRICT_TENANT_ISOLATION', true);
    this.enforceRoleMatchingPolicy = this.getBool(env, 'ENFORCE_ROLE_MATCHING_POLICY', true);
  }

  private getBool(env: any, key: string, defaultValue: boolean): boolean {
    if (!env) return defaultValue;
    const value = env[key] !== undefined ? env[key] : env[`SEARCH_PERMISSIONS_${key}`];
    if (value !== undefined && value !== null) {
      if (typeof value === 'boolean') return value;
      return String(value).toLowerCase() === 'true';
    }
    return defaultValue;
  }
}
