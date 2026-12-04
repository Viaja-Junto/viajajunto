import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Bell } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import SkeletonText from '@/components/SkeletonText';
import NotificationItem from '@/components/NotificationItem';
import { ROUTES } from '@/constants/routes';
import { useOpenNotification } from '@/hooks/useOpenNotification';
import {
  useMarkAllNotificationsRead,
  useNotifications,
  useUnreadCount,
} from '@/services/notifications/queries';
import type { AppNotification } from '@/services/notifications/types';
import StateNote from '@/components/StateNote';

/** Acima disso, o número do sino vira "9+". */
const BADGE_MAX = 9;

interface NotificationListProps {
  onOpen: (notification: AppNotification) => void;
}

function NotificationList({ onOpen }: NotificationListProps) {
  const { data, isPending, isError } = useNotifications(true);

  if (isPending) {
    return (
      <div
        aria-busy="true"
        aria-label="Carregando notificações"
        className="flex flex-col gap-sm p-sm"
      >
        <SkeletonText typography="type-body-sm" className="w-56" />
        <SkeletonText typography="type-body-sm" className="w-44" />
      </div>
    );
  }

  if (isError) {
    return (
      <StateNote className="p-sm type-body-sm">
        Não foi possível carregar as notificações.
      </StateNote>
    );
  }

  if (data.length === 0) {
    return <StateNote className="p-sm type-body-sm">Nenhuma notificação por aqui.</StateNote>;
  }

  return (
    <m.ul
      variants={staggerList}
      initial="hidden"
      animate="visible"
      className="m-0 flex max-h-96 list-none flex-col overflow-y-auto p-0"
    >
      {data.map((notification) => (
        <m.li key={notification.id} variants={fadeRise}>
          <NotificationItem notification={notification} onOpen={onOpen} />
        </m.li>
      ))}
    </m.ul>
  );
}

/** Sino do topo (DS): o número de não lidas e o painel com as notificações mais recentes. */
function NotificationBell() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openTarget = useOpenNotification();
  const unread = useUnreadCount().data ?? 0;
  const markAll = useMarkAllNotificationsRead();
  const badge = unread > BADGE_MAX ? `${BADGE_MAX}+` : String(unread);

  function openNotification(notification: AppNotification) {
    setOpen(false);
    openTarget(notification);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={unread > 0 ? `Notificações, ${unread} não lidas` : 'Notificações'}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="relative flex size-10 cursor-pointer items-center justify-center rounded-full text-on-surface-muted transition-colors duration-(--vj-duration-fast) hover:bg-surface-sunken hover:text-on-surface"
      >
        <Bell size={20} strokeWidth={1.75} aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-secondary px-1 text-on-primary type-label-sm"
          >
            {badge}
          </span>
        )}
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        aria-label="Notificações"
        className="flex w-[min(22rem,calc(100vw-1rem))] flex-col gap-xs"
      >
        <div className="flex items-center justify-between gap-sm px-sm pt-xs">
          <h2 className="m-0 type-title">Notificações</h2>
          {unread > 0 && (
            <Button
              variant="ghost"
              loading={markAll.isPending}
              onClick={() => markAll.mutate()}
              className="-mr-2 type-label-sm"
            >
              Marcar todas como lidas
            </Button>
          )}
        </div>
        <NotificationList onOpen={openNotification} />
        <Link
          to={ROUTES.notifications}
          onClick={() => setOpen(false)}
          className="flex h-11 items-center justify-center rounded-sm border-t border-outline text-on-surface type-label hover:bg-surface-sunken"
        >
          Ver todas
        </Link>
      </Popover>
    </>
  );
}

export default NotificationBell;
