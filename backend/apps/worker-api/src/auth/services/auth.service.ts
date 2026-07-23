import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../types/errors.types';
import { ApiKeyService, type GeneratedApiKey } from '../api-keys/api-key.service';
import type { JwtAuthService } from '../jwt/jwt.service';
import { PasswordService } from '../password/password.service';
import type { ApiKeyRepository } from '../repositories/api-key.repository';
import type { SessionRepository } from '../repositories/session.repository';
import type { UserRepository } from '../repositories/user.repository';
import type {
  ApiKeyEntity,
  AuthTokens,
  SessionEntity,
  UserWithPermissions,
} from '../types/auth.types';

export interface LoginClientMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
  deviceType?: string | null;
}

export class AuthService {
  private passwordService: PasswordService;
  private apiKeyService: ApiKeyService;

  constructor(
    private userRepository: UserRepository,
    private sessionRepository: SessionRepository,
    private apiKeyRepository: ApiKeyRepository,
    private jwtService: JwtAuthService,
  ) {
    this.passwordService = new PasswordService();
    this.apiKeyService = new ApiKeyService();
  }

  /**
   * Registers a new user account, hashes password via PBKDF2, and assigns default learner role.
   */
  public async register(data: {
    email: string;
    password: string;
    fullName: string;
  }): Promise<UserWithPermissions> {
    const existing = await this.userRepository.findByEmailWithPermissions(data.email);
    if (existing) {
      throw new ConflictError(
        `An account with email '${data.email}' already exists.`,
        'EMAIL_ALREADY_EXISTS',
      );
    }

    const passwordHash = await this.passwordService.hashPassword(data.password);
    return await this.userRepository.registerUser({
      email: data.email,
      passwordHash,
      fullName: data.fullName,
    });
  }

  /**
   * Authenticates user credentials, creates a D1 session, and returns JWT tokens.
   */
  public async login(
    data: { email: string; password: string },
    meta?: LoginClientMeta,
  ): Promise<{ user: UserWithPermissions; tokens: AuthTokens }> {
    const user = await this.userRepository.findByEmailWithPermissions(data.email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password.', 'INVALID_CREDENTIALS', 401);
    }

    if (user.status !== 'active') {
      throw new AuthenticationError(
        'Your account is currently inactive or suspended.',
        'ACCOUNT_DISABLED',
        403,
      );
    }

    const isValidPassword = await this.passwordService.verifyPassword(
      data.password,
      user.passwordHash,
    );
    if (!isValidPassword) {
      throw new AuthenticationError('Invalid email or password.', 'INVALID_CREDENTIALS', 401);
    }

    // Expiry for D1 session (30 days matching refresh token duration)
    const sessionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    // Create session record
    const dummyHash = crypto.randomUUID(); // Placeholder hash until tokens are generated
    const session = await this.sessionRepository.createSession({
      userId: user.id,
      refreshTokenHash: dummyHash,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      deviceType: meta?.deviceType,
      expiresAt: sessionExpiresAt,
    });

    // Issue signed JWT access & refresh tokens
    const { tokens, refreshTokenPlain } = await this.jwtService.generateAuthTokens(
      user,
      session.id,
    );

    // Compute SHA-256 hash of refresh token and update session record
    const refreshTokenHash = await this.apiKeyService.hashApiKey(refreshTokenPlain);
    await this.sessionRepository.update(session.id, { refreshTokenHash });

    return { user, tokens };
  }

  /**
   * Rotates and refreshes an access token using a valid refresh token.
   */
  public async refreshTokens(refreshTokenStr: string): Promise<AuthTokens> {
    const claims = await this.jwtService.verifyToken(refreshTokenStr);
    if (claims.type !== 'refresh' || !claims.sessionId) {
      throw new AuthenticationError('Invalid refresh token type.', 'INVALID_REFRESH_TOKEN', 401);
    }

    const refreshTokenHash = await this.apiKeyService.hashApiKey(refreshTokenStr);
    const session = await this.sessionRepository.findActiveSession(claims.sub, refreshTokenHash);

    if (!session) {
      throw new AuthenticationError(
        'Refresh token session has expired or been revoked.',
        'SESSION_INVALID',
        401,
      );
    }

    const user = await this.userRepository.findByIdWithPermissions(claims.sub);
    if (!user || user.status !== 'active') {
      throw new AuthenticationError(
        'User account associated with this session is inactive.',
        'ACCOUNT_DISABLED',
        403,
      );
    }

    // Touch last active timestamp
    await this.sessionRepository.updateLastActive(session.id);

    // Re-issue fresh access & refresh tokens
    const { tokens, refreshTokenPlain } = await this.jwtService.generateAuthTokens(
      user,
      session.id,
    );
    const newRefreshTokenHash = await this.apiKeyService.hashApiKey(refreshTokenPlain);
    await this.sessionRepository.update(session.id, { refreshTokenHash: newRefreshTokenHash });

    return tokens;
  }

  /**
   * Revokes current active session.
   */
  public async logout(sessionId: string, userId: string): Promise<void> {
    const revoked = await this.sessionRepository.revokeSession(sessionId, userId);
    if (!revoked) {
      throw new NotFoundError('Active session not found or already revoked.', 'SESSION_NOT_FOUND');
    }
  }

  /**
   * Fetches current authenticated user details.
   */
  public async getCurrentUser(userId: string): Promise<UserWithPermissions> {
    const user = await this.userRepository.findByIdWithPermissions(userId);
    if (!user) {
      throw new NotFoundError('User profile not found.', 'USER_NOT_FOUND');
    }
    return user;
  }

  /**
   * Lists all active multi-device sessions for current user.
   */
  public async getUserSessions(userId: string): Promise<SessionEntity[]> {
    return await this.sessionRepository.findActiveSessionsByUserId(userId);
  }

  /**
   * Revokes a specific multi-device session.
   */
  public async revokeUserSession(userId: string, sessionId: string): Promise<void> {
    const revoked = await this.sessionRepository.revokeSession(sessionId, userId);
    if (!revoked) {
      throw new NotFoundError('Session not found or already revoked.', 'SESSION_NOT_FOUND');
    }
  }

  /**
   * Creates a new API Key for user.
   */
  public async createApiKey(
    userId: string,
    keyName: string,
    scopes?: string[],
    expiresInDays?: number,
  ): Promise<GeneratedApiKey & { apiKeyId: string }> {
    const generated = await this.apiKeyService.generateApiKey();
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const record = await this.apiKeyRepository.createApiKey({
      userId,
      keyName,
      keyHash: generated.keyHash,
      keyPrefix: generated.keyPrefix,
      scopes,
      expiresAt,
    });

    return {
      apiKeyId: record.id,
      rawKey: generated.rawKey,
      keyHash: generated.keyHash,
      keyPrefix: generated.keyPrefix,
    };
  }

  /**
   * Revokes / deactivates an API key.
   */
  public async revokeApiKey(userId: string, apiKeyId: string): Promise<void> {
    const revoked = await this.apiKeyRepository.revokeApiKey(apiKeyId, userId);
    if (!revoked) {
      throw new NotFoundError('API key not found or already deactivated.', 'API_KEY_NOT_FOUND');
    }
  }

  /**
   * Authenticates an incoming raw API Key.
   */
  public async authenticateApiKey(
    rawKey: string,
  ): Promise<{ user: UserWithPermissions; apiKey: ApiKeyEntity }> {
    if (!this.apiKeyService.isApiKeyFormat(rawKey)) {
      throw new AuthenticationError('Invalid API key format.', 'API_KEY_FORMAT_INVALID', 401);
    }

    const keyHash = await this.apiKeyService.hashApiKey(rawKey);
    const apiKey = await this.apiKeyRepository.findByKeyHash(keyHash);

    if (!apiKey) {
      throw new AuthenticationError(
        'API key is invalid, inactive, or expired.',
        'API_KEY_INVALID',
        401,
      );
    }

    const user = await this.userRepository.findByIdWithPermissions(apiKey.userId);
    if (!user || user.status !== 'active') {
      throw new AuthenticationError(
        'User account tied to API key is inactive.',
        'ACCOUNT_DISABLED',
        403,
      );
    }

    // Touch last used timestamp asynchronously
    await this.apiKeyRepository.updateLastUsed(apiKey.id);

    return { user, apiKey };
  }
}
