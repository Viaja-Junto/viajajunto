import type { z } from 'zod';
import type { notificationSchema } from '@/services/notifications/schemas';

type AppNotification = z.infer<typeof notificationSchema>;

export type { AppNotification };
