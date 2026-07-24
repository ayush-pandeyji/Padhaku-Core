import type { PermissionConfiguration } from './PermissionConfiguration';

/**
 * Security context evaluating search document permissions.
 */
export interface PermissionContext {
  userId: string;
  role: string;
  platform: string;
  organization?: string;
  university?: string;
  college?: string;
  department?: string;
  branch?: string;
  semester?: number;

  // Global user permissions resolved from auth principal
  permissions: string[];

  // Environment and config flags
  featureFlags?: Record<string, boolean>;
  configuration: PermissionConfiguration;

  // Tenant / Multi-tenant scope context
  tenantId?: string;
}
