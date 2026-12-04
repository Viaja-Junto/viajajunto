import type { AppNotification } from '@/services/notifications/types';
import { cn } from '@/utils/cn';
import { formatRelativeTime, notificationMessage } from '@/utils/notifications';

interface NotificationItemProps {
  notification: AppNotification;
  onOpen: (notification: AppNotification) => void;
}

/** Uma notificação: o ponto das não lidas, o texto (em negrito se não lida) e há quanto tempo. */
function NotificationItem({ notification, onOpen }: NotificationItemProps) {
  const message = notificationMessage(notification);
  const time = formatRelativeTime(notification.createdAt);

  return (
    <button
      type="button"
      aria-label={`${message} ${time}${notification.read ? '' : ', não lida'}`}
      onClick={() => onOpen(notification)}
      className="flex min-h-11 w-full cursor-pointer items-start gap-sm rounded-sm px-sm py-2.5 text-left hover:bg-surface-sunken"
    >
      <span
        aria-hidden
        className={cn(
          'mt-1.5 size-2 shrink-0 rounded-full',
          notification.read ? 'bg-transparent' : 'bg-secondary'
        )}
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={cn('type-body-sm', !notification.read && 'font-semibold')}>{message}</span>
        <span className="text-on-surface-muted type-label-sm">{time}</span>
      </span>
    </button>
  );
}

export default NotificationItem;
