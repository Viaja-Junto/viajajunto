import { api } from '@/services/api';
import {
  markedReadSchema,
  notificationPageSchema,
  notificationSchema,
  unreadCountSchema,
} from '@/services/notifications/schemas';

interface NotificationsQuery {
  page: number;
  limit: number;
}

/** Notificações de quem está logado: as não lidas primeiro, e as mais novas antes. */
function listNotifications(query: NotificationsQuery, signal?: AbortSignal) {
  return api.get('/notifications', {
    schema: notificationPageSchema,
    params: { ...query },
    signal,
  });
}

function getUnreadCount(signal?: AbortSignal) {
  return api.get('/notifications/unread-count', { schema: unreadCountSchema, signal });
}

function markNotificationRead(id: string) {
  return api.patch(`/notifications/${encodeURIComponent(id)}/read`, { schema: notificationSchema });
}

function markAllNotificationsRead() {
  return api.patch('/notifications/read-all', { schema: markedReadSchema });
}

export { getUnreadCount, listNotifications, markAllNotificationsRead, markNotificationRead };
