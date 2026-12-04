import { z } from 'zod';

/** Token do retorno do login com Google. */
const accessTokenSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().int().positive(),
});

const userRoleSchema = z.enum(['USER', 'ADMIN']);

/** GET /auth/me */
const currentUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: userRoleSchema,
  createdAt: z.iso.datetime(),
});

export { accessTokenSchema, currentUserSchema, userRoleSchema };
