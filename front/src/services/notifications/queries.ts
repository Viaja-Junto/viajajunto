import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notifications';
import { useIsAuthenticated } from '@/stores/useSessionStore';

/** De quanto em quanto tempo o sino confere se chegou algo novo. */
const UNREAD_POLL_MS = 60_000;

/** Quantas o painel do sino mostra, e quantas a tela carrega por vez. */
const BELL_LIMIT = 20;
const NOTIFICATIONS_PAGE_SIZE = 20;

const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  pages: () => [...notificationKeys.all, 'pages'] as const,
  unread: () => [...notificationKeys.all, 'unread'] as const,
};

/** Não lidas, para o número no sino. Confere de tempos em tempos enquanto a pessoa está logada. */
function useUnreadCount() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: notificationKeys.unread(),
    queryFn: ({ signal }) => getUnreadCount(signal),
    enabled: isAuthenticated,
    refetchInterval: UNREAD_POLL_MS,
    select: (data) => data.unread,
  });
}

/** As notificações mais recentes. Só busca com o painel aberto. */
function useNotifications(enabled: boolean) {
  return useQuery({
    queryKey: notificationKeys.list(),
    queryFn: ({ signal }) => listNotifications({ page: 1, limit: BELL_LIMIT }, signal),
    enabled,
    select: (page) => page.data,
  });
}

/** Todas as notificações, em páginas, para a tela "Notificações" ("Mostrar mais"). */
function useNotificationPages() {
  return useInfiniteQuery({
    queryKey: notificationKeys.pages(),
    queryFn: ({ pageParam, signal }) =>
      listNotifications({ page: pageParam, limit: NOTIFICATIONS_PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.hasNext ? meta.page + 1 : undefined),
    select: ({ pages }) => ({
      notifications: pages.flatMap((page) => page.data),
      total: pages[0]?.meta.total ?? 0,
    }),
  });
}

function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export {
  notificationKeys,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationPages,
  useNotifications,
  useUnreadCount,
};
