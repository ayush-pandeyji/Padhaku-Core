import { z } from 'zod';
import { emailSchema, uuidSchema } from '../../validators/common.validators';

// Password complexity rules: minimum 8 characters, at least 1 uppercase, 1 lowercase, 1 number
export const passwordSchema = z
  .string()
  .min(8, { message: 'Password must be at least 8 characters long.' })
  .max(128, { message: 'Password must not exceed 128 characters.' })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter.' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter.' })
  .regex(/[0-9]/, { message: 'Password must contain at least one number.' });

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  fullName: z
    .string()
    .min(2, { message: 'Full name must be at least 2 characters long.' })
    .max(100, { message: 'Full name must not exceed 100 characters.' }),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: 'Password is required.' }),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, { message: 'Refresh token is required.' }),
});

export const createApiKeySchema = z.object({
  keyName: z
    .string()
    .min(2, { message: 'API key name must be at least 2 characters long.' })
    .max(50, { message: 'API key name must not exceed 50 characters.' }),
  scopes: z.array(z.string()).optional(),
  expiresInDays: z
    .number()
    .int()
    .positive()
    .max(365, { message: 'Expiration cannot exceed 365 days.' })
    .optional(),
});

export const idParamSchema = z.object({
  id: uuidSchema,
});
