import type { Context } from 'hono';
import { sendPaginated, sendSuccess } from '../../utils/response.utils';
import { ApiKeyService } from '../api-keys/api-key.service';
import { JwtAuthService } from '../jwt/jwt.service';
import { ApiKeyRepository } from '../repositories/api-key.repository';
import { SessionRepository } from '../repositories/session.repository';
import { UserRepository } from '../repositories/user.repository';
import { AuthService } from '../services/auth.service';
import type { AuthPrincipal } from '../types/auth.types';

export class AuthController {
  private getAuthService(c: Context): AuthService {
    const userRepo = new UserRepository(c.env.DB);
    const sessionRepo = new SessionRepository(c.env.DB);
    const apiKeyRepo = new ApiKeyRepository(c.env.DB);
    const jwtService = new JwtAuthService(c.env.JWT_SECRET);
    return new AuthService(userRepo, sessionRepo, apiKeyRepo, jwtService);
  }

  public register = async (c: Context): Promise<Response> => {
    const body = c.get('body') as { email: string; password: string; fullName: string };
    const authService = this.getAuthService(c);
    const user = await authService.register(body);
    return sendSuccess(c, { user }, 201);
  };

  public login = async (c: Context): Promise<Response> => {
    const body = c.get('body') as { email: string; password: string };
    const ipAddress = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For');
    const userAgent = c.req.header('User-Agent');
    const deviceType = c.req.header('CF-Device-Type') || 'web';

    const authService = this.getAuthService(c);
    const { user, tokens } = await authService.login(body, { ipAddress, userAgent, deviceType });
    return sendSuccess(c, { user, tokens }, 200);
  };

  public refresh = async (c: Context): Promise<Response> => {
    const body = c.get('body') as { refreshToken: string };
    const authService = this.getAuthService(c);
    const tokens = await authService.refreshTokens(body.refreshToken);
    return sendSuccess(c, { tokens }, 200);
  };

  public logout = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal;
    const authService = this.getAuthService(c);

    if (principal?.sessionId) {
      await authService.logout(principal.sessionId, principal.userId);
    }
    return sendSuccess(c, { message: 'Logged out successfully.' }, 200);
  };

  public me = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal;
    const authService = this.getAuthService(c);
    const user = await authService.getCurrentUser(principal.userId);
    return sendSuccess(c, { user, principal }, 200);
  };

  public getSessions = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal;
    const authService = this.getAuthService(c);
    const sessions = await authService.getUserSessions(principal.userId);
    return sendPaginated(c, sessions, 1, sessions.length || 10, sessions.length);
  };

  public revokeSession = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal;
    const sessionId = c.req.param('id') || '';
    const authService = this.getAuthService(c);
    await authService.revokeUserSession(principal.userId, sessionId);
    return sendSuccess(c, { message: `Session '${sessionId}' revoked successfully.` }, 200);
  };

  public createApiKey = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal;
    const body = c.get('body') as { keyName: string; scopes?: string[]; expiresInDays?: number };
    const authService = this.getAuthService(c);

    const keyResult = await authService.createApiKey(
      principal.userId,
      body.keyName,
      body.scopes,
      body.expiresInDays,
    );

    return sendSuccess(
      c,
      {
        id: keyResult.apiKeyId,
        keyName: body.keyName,
        keyPrefix: keyResult.keyPrefix,
        rawKey: keyResult.rawKey, // Returned ONCE upon creation
        message: 'Store your raw API key securely. It will not be shown again.',
      },
      201,
    );
  };

  public revokeApiKey = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal;
    const apiKeyId = c.req.param('id') || '';
    const authService = this.getAuthService(c);
    await authService.revokeApiKey(principal.userId, apiKeyId);
    return sendSuccess(c, { message: `API Key '${apiKeyId}' revoked successfully.` }, 200);
  };
}
