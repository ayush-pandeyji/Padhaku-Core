export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  status: UserStatus;
  emailVerifiedAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserWithPermissions extends UserEntity {
  roles: string[];
  permissions: string[];
}

export interface RoleEntity {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PermissionEntity {
  id: string;
  name: string;
  slug: string;
  module: string;
  description?: string | null;
  createdAt: string;
}

export interface SessionEntity {
  id: string;
  userId: string;
  refreshTokenHash: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  deviceType?: string | null;
  isRevoked: boolean;
  expiresAt: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface ApiKeyEntity {
  id: string;
  userId: string;
  keyName: string;
  keyHash: string;
  keyPrefix: string;
  scopes?: string[] | null;
  isActive: boolean;
  expiresAt?: string | null;
  lastUsedAt?: string | null;
  createdAt: string;
}

export interface AuthPrincipal {
  userId: string;
  email?: string;
  roles: string[];
  permissions: string[];
  sessionId?: string;
  apiKeyId?: string;
}

export interface JwtTokenClaims extends Record<string, unknown> {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
  sessionId?: string;
  type: 'access' | 'refresh';
  exp: number;
  iat: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresInSeconds: number;
}
