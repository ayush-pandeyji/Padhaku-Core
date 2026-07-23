export interface PlatformEntity {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  domainUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformSettingsEntity {
  id: string;
  platformId: string;
  settingKey: string;
  settingValue: string;
  settingType: 'string' | 'boolean' | 'number' | 'json';
  createdAt: string;
  updatedAt: string;
}

export interface PlatformBrandingEntity {
  id: string;
  platformId: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  themeMode: 'light' | 'dark' | 'system';
  customCss?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureFlagEntity {
  id: string;
  platformId?: string | null;
  flagKey: string;
  isEnabled: boolean;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationEntity {
  id: string;
  name: string;
  code: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformWithBranding extends PlatformEntity {
  branding?: PlatformBrandingEntity | null;
  settings?: Record<string, unknown>;
}
