import { useRef, useState } from 'react';
import {
  BedDouble,
  Bus,
  Compass,
  MoreHorizontal,
  Receipt,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import type { SpotCategory } from '@/services/touristSpots/types';
import { useDeleteTripExpense } from '@/services/tripExpenses/queries';
import type { TripExpense } from '@/services/tripExpenses/types';
import { cn } from '@/utils/cn';
import { formatMoney } from '@/utils/money';
import { toast, toastError } from '@/stores/useToastStore';

const CATEGORY_ICONS: Record<SpotCategory, LucideIcon> = {
  TOUR: Compass,
  FOOD: UtensilsCrossed,
  LODGING: BedDouble,
  TRANSPORT: Bus,
  OTHER: Receipt,
};

const ITEM_CLASSES =
  'flex h-11 w-full cursor-pointer items-center rounded-sm px-sm text-left type-body hover:bg-surface-sunken';

interface ExpenseRowProps {
  expense: TripExpense;
  currency: string;
  /** Nome de cada pessoa da viagem, por id. */
  names: Map<string, string>;
  /** Só para quem pode editar: abre "Editar despesa". */
  onEdit?: () => void;
}

/** "Dividido entre 3 pessoas", "Só para Ana" ou "Valores diferentes por pessoa". */
function splitLabel(expense: TripExpense, names: Map<string, string>) {
  if (expense.splitType === 'EXACT') {
    return 'valores diferentes por pessoa';
  }

  if (expense.shares.length === 1) {
    return `só para ${names.get(expense.shares[0]?.userId ?? '') ?? 'uma pessoa'}`;
  }

  return `dividido entre ${expense.shares.length} pessoas`;
}

/** Despesa (DS `row`): categoria, descrição, quem pagou e como dividiu, e o valor à direita. */
function ExpenseRow({ expense, currency, names, onEdit }: ExpenseRowProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const remove = useDeleteTripExpense();
  const Icon = expense.category ? CATEGORY_ICONS[expense.category] : Receipt;
  const payer = names.get(expense.payerId) ?? 'Alguém';

  return (
    <div className="flex items-center gap-md px-sm py-3">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-on-surface-muted"
      >
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h4 className="m-0 truncate type-title">{expense.description}</h4>
        <p className="m-0 text-on-surface-muted type-body-sm">
          {`${payer} pagou, ${splitLabel(expense, names)}`}
          {expense.category && (
            <span className="sr-only">{`, ${SPOT_CATEGORY_LABEL[expense.category]}`}</span>
          )}
        </p>
      </div>
      <span className="shrink-0 type-number">{formatMoney(expense.amount, currency)}</span>
      {onEdit && (
        <>
          <Button
            ref={triggerRef}
            variant="ghost"
            loading={remove.isPending}
            aria-label={`Ações de ${expense.description}`}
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
            className="w-56"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onEdit();
              }}
              className={ITEM_CLASSES}
            >
              Editar despesa
            </button>
            <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                remove.mutate(expense.id, {
                  onSuccess: () => toast('Despesa removida'),
                  onError: () => toastError('Não deu para remover a despesa. Tente de novo.'),
                });
              }}
              className={cn(ITEM_CLASSES, 'text-error')}
            >
              Remover despesa
            </button>
          </Popover>
        </>
      )}
    </div>
  );
}

export default ExpenseRow;
