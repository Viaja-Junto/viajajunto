import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';

/**
 * Tipo da notificação. Tipo novo que o front ainda não conhece não quebra a lista: aparece com
 * um texto genérico (ver `utils/notifications`).
 */
const notificationTypeSchema = z.string();

/** GET /notifications */
const notificationSchema = z.object({
  id: z.string(),
  tripId: z.string().nullable(),
  type: notificationTypeSchema,
  actorId: z.string().nullable(),
  payload: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
  read: z.boolean(),
  readAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

const notificationPageSchema = paginatedSchema(notificationSchema);

/** GET /notifications/unread-count */
const unreadCountSchema = z.object({ unread: z.number().int().nonnegative() });

/** PATCH /notifications/read-all */
const markedReadSchema = z.object({ updated: z.number().int().nonnegative() });

export { markedReadSchema, notificationPageSchema, notificationSchema, unreadCountSchema };
