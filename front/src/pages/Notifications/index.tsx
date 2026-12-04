import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import BackLink from '@/components/BackLink';
import Button from '@/components/Button';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import NotificationItem from '@/components/NotificationItem';
import SkeletonText from '@/components/SkeletonText';
import { ROUTES } from '@/constants/routes';
import { useOpenNotification } from '@/hooks/useOpenNotification';
import {
  useMarkAllNotificationsRead,
  useNotificationPages,
  useUnreadCount,
} from '@/services/notifications/queries';
import { pageTitle } from '@/utils/pageTitle';

const SKELETON_ROWS = 4;
const LIST_CLASSES = 'm-0 flex list-none flex-col divide-y divide-outline p-0';

function NotificationsSkeleton() {
  return (
    <ul aria-busy="true" aria-label="Carregando notificações" className={LIST_CLASSES}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li key={index} className="flex items-start gap-sm px-sm py-2.5">
          <span className="mt-1.5 size-2 shrink-0" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <SkeletonText typography="type-body-sm" className="w-3/4" />
            <SkeletonText typography="type-label-sm" className="w-20" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function NotificationsContent() {
  const query = useNotificationPages();
  const openNotification = useOpenNotification();

  if (query.isPending) {
    return <NotificationsSkeleton />;
  }

  if (query.isError) {
    return (
      <ErrorState error={query.error} onRetry={() => query.refetch()} retrying={query.isFetching} />
    );
  }

  if (query.data.notifications.length === 0) {
    return (
      <EmptyState message="Nenhuma notificação por aqui. Quando alguém mexer nas suas viagens ou a moderação olhar uma sugestão sua, aparece aqui." />
    );
  }

  return (
    <div className="flex flex-col gap-md">
      <m.ul variants={staggerList} initial="hidden" animate="visible" className={LIST_CLASSES}>
        {query.data.notifications.map((notification) => (
          <m.li key={notification.id} variants={fadeRise} className="py-xs">
            <NotificationItem notification={notification} onOpen={openNotification} />
          </m.li>
        ))}
      </m.ul>
      {query.hasNextPage && (
        <Button
          variant="soft"
          className="self-center"
          loading={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        >
          Mostrar mais
        </Button>
      )}
    </div>
  );
}

/** Todas as notificações: as não lidas primeiro. Abrir uma marca como lida e leva até ela. */
function Notifications() {
  const unread = useUnreadCount().data ?? 0;
  const markAll = useMarkAllNotificationsRead();

  return (
    <Container className="flex max-w-[48rem] flex-col gap-xl pt-md pb-3xl">
      <title>{pageTitle('Notificações')}</title>
      <BackLink fallback={ROUTES.home} label="Voltar" />
      <header className="flex flex-col gap-md sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-xs">
          <h1 className="m-0 type-headline-lg">Notificações</h1>
          <p className="m-0 text-on-surface-muted type-body">
            {unread > 0
              ? `${unread} não ${unread === 1 ? 'lida' : 'lidas'}.`
              : 'Tudo lido por aqui.'}
          </p>
        </div>
        {unread > 0 && (
          <Button
            variant="soft"
            className="self-start"
            loading={markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            Marcar todas como lidas
          </Button>
        )}
      </header>
      <NotificationsContent />
    </Container>
  );
}

export default Notifications;
