import { useNavigate } from 'react-router';
import { useMarkNotificationRead } from '@/services/notifications/queries';
import type { AppNotification } from '@/services/notifications/types';
import { notificationTarget } from '@/utils/notifications';

/** Abrir uma notificação: marca como lida e leva para a viagem (ou para "Minhas sugestões"). */
function useOpenNotification() {
  const navigate = useNavigate();
  const markRead = useMarkNotificationRead();

  return (notification: AppNotification) => {
    if (!notification.read) {
      markRead.mutate(notification.id);
    }

    const target = notificationTarget(notification);

    if (target) {
      void navigate(target);
    }
  };
}

export { useOpenNotification };
