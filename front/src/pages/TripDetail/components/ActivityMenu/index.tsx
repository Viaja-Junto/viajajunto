import { useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import { useDeleteTripActivity, useUpdateActivityStatus } from '@/services/tripActivities/queries';
import type { ActivityStatus, TripActivity } from '@/services/tripActivities/types';
import { cn } from '@/utils/cn';
import { toast, toastError } from '@/stores/useToastStore';

interface ActivityMenuProps {
  activity: TripActivity;
  name: string;
  onEdit: () => void;
}

/** O que o menu oferece em cada status: o texto do item e a confirmação depois. */
interface StatusAction {
  status: ActivityStatus;
  label: string;
  done: string;
}

const TO_CONFIRMED: StatusAction = {
  status: 'CONFIRMED',
  label: 'Marcar como confirmada',
  done: 'Atividade confirmada',
};
const TO_COMPLETED: StatusAction = {
  status: 'COMPLETED',
  label: 'Marcar como feita',
  done: 'Atividade marcada como feita',
};
const TO_PENDING: StatusAction = {
  status: 'PENDING',
  label: 'Voltar para em aberto',
  done: 'Atividade voltou para em aberto',
};

const STATUS_ACTIONS: Record<ActivityStatus, StatusAction[]> = {
  PENDING: [TO_CONFIRMED, TO_COMPLETED],
  CONFIRMED: [TO_COMPLETED, TO_PENDING],
  COMPLETED: [TO_CONFIRMED, TO_PENDING],
};

const ITEM_CLASSES =
  'flex h-11 w-full cursor-pointer items-center rounded-sm px-sm text-left type-body hover:bg-surface-sunken';

/** Ações de uma atividade (para quem edita): editar, confirmar, marcar como feita, voltar para "em aberto" ou remover. */
function ActivityMenu({ activity, name, onEdit }: ActivityMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const update = useUpdateActivityStatus(activity.tripDestinationId);
  const remove = useDeleteTripActivity(activity.tripDestinationId);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function changeStatus({ status, done }: StatusAction) {
    close();
    update.mutate(
      { activityId: activity.id, status },
      {
        onSuccess: () => toast(done),
        onError: () => toastError('Não deu para mudar a atividade. Tente de novo.'),
      }
    );
  }

  function handleEdit() {
    close();
    onEdit();
  }

  function handleRemove() {
    close();
    remove.mutate(activity.id, {
      onSuccess: () => toast('Atividade removida'),
      onError: () => toastError('Não deu para remover a atividade. Tente de novo.'),
    });
  }

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        loading={update.isPending || remove.isPending}
        aria-label={`Ações de ${name}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="-mr-1 size-10 shrink-0 p-0 text-on-surface-muted"
      >
        <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden />
      </Button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        aria-label={`Ações de ${name}`}
        className="w-60"
      >
        <button type="button" onClick={handleEdit} className={ITEM_CLASSES}>
          Editar atividade
        </button>
        {STATUS_ACTIONS[activity.status].map((action) => (
          <button
            key={action.status}
            type="button"
            onClick={() => changeStatus(action)}
            className={ITEM_CLASSES}
          >
            {action.label}
          </button>
        ))}
        <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
        <button type="button" onClick={handleRemove} className={cn(ITEM_CLASSES, 'text-error')}>
          Remover atividade
        </button>
      </Popover>
    </>
  );
}

export default ActivityMenu;
