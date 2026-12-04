import { useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import { useUpdateMemberPermission } from '@/services/tripMembers/queries';
import type { MemberPermission } from '@/services/tripMembers/types';
import { cn } from '@/utils/cn';
import { PEOPLE_ROLE_LABELS } from '@/utils/tripLabels';
import type { TripPerson } from '@/utils/tripPeople';
import { toast, toastError } from '@/stores/useToastStore';

interface MemberRoleMenuProps {
  tripId: string;
  person: TripPerson;
  onRemove: () => void;
}

const PERMISSIONS: MemberPermission[] = ['EDITOR', 'VIEWER'];

const ITEM_CLASSES =
  'flex h-11 w-full cursor-pointer items-center justify-between gap-md rounded-sm px-sm text-left type-body hover:bg-surface-sunken';

/** Papel de um convidado, para o dono: trocar entre editar e só acompanhar, ou remover. */
function MemberRoleMenu({ tripId, person, onRemove }: MemberRoleMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const update = useUpdateMemberPermission(tripId);
  const label = PEOPLE_ROLE_LABELS[person.role];

  function choose(permission: MemberPermission) {
    setOpen(false);
    triggerRef.current?.focus();

    if (person.member && permission !== person.member.permission) {
      update.mutate(
        { memberId: person.member.id, permission },
        {
          onSuccess: () =>
            toast(`${person.name} agora ${PEOPLE_ROLE_LABELS[permission].toLowerCase()}`),
          onError: () => toastError('Não deu para mudar o papel. Tente de novo.'),
        }
      );
    }
  }

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        loading={update.isPending}
        aria-label={`Papel de ${person.name}: ${label}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="-mr-2 shrink-0 gap-1 px-2 text-on-surface-muted type-body-sm"
      >
        {label}
        <ChevronDown size={16} strokeWidth={1.75} aria-hidden />
      </Button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        aria-label={`Papel de ${person.name}`}
        className="w-56"
      >
        {PERMISSIONS.map((permission) => {
          const current = person.role === permission;

          return (
            <button
              key={permission}
              type="button"
              aria-pressed={current}
              onClick={() => choose(permission)}
              className={ITEM_CLASSES}
            >
              {PEOPLE_ROLE_LABELS[permission]}
              {current && <Check size={18} strokeWidth={1.75} aria-hidden />}
            </button>
          );
        })}
        <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onRemove();
          }}
          className={cn(ITEM_CLASSES, 'text-error')}
        >
          Remover da viagem
        </button>
      </Popover>
    </>
  );
}

export default MemberRoleMenu;
