import { useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import { cn } from '@/utils/cn';

const ITEM_CLASSES =
  'flex h-11 w-full cursor-pointer items-center rounded-sm px-sm text-left type-body hover:bg-surface-sunken';

interface StopMenuProps {
  name: string;
  onEdit: () => void;
  /** Sem a função, a parada já é a primeira (ou a última) e o item não aparece. */
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove: () => void;
  /** Reordenando: o botão mostra o spinner. */
  busy?: boolean;
}

/** Ações de uma parada (para quem edita): editar, mudar de posição no roteiro ou remover. */
function StopMenu({ name, onEdit, onMoveUp, onMoveDown, onRemove, busy = false }: StopMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function run(action: () => void) {
    setOpen(false);
    triggerRef.current?.focus();
    action();
  }

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        loading={busy}
        aria-label={`Ações de ${name}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="-mt-2 -mr-2 size-11 shrink-0 p-0 text-on-surface-muted"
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
        <button type="button" onClick={() => run(onEdit)} className={ITEM_CLASSES}>
          Editar parada
        </button>
        {onMoveUp && (
          <button type="button" onClick={() => run(onMoveUp)} className={ITEM_CLASSES}>
            Subir no roteiro
          </button>
        )}
        {onMoveDown && (
          <button type="button" onClick={() => run(onMoveDown)} className={ITEM_CLASSES}>
            Descer no roteiro
          </button>
        )}
        <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
        <button
          type="button"
          onClick={() => run(onRemove)}
          className={cn(ITEM_CLASSES, 'text-error')}
        >
          Remover do roteiro
        </button>
      </Popover>
    </>
  );
}

export default StopMenu;
