import type { z } from 'zod';
import type { accessTokenSchema, currentUserSchema, userRoleSchema } from '@/services/auth/schemas';

type AccessToken = z.infer<typeof accessTokenSchema>;
type UserRole = z.infer<typeof userRoleSchema>;
type CurrentUser = z.infer<typeof currentUserSchema>;

export type { AccessToken, CurrentUser, UserRole };
