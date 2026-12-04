import { useState } from 'react';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { fade, listItem, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import Skeleton from '@/components/Skeleton';
import ExpenseDialog from '@/pages/TripDetail/components/ExpenseDialog';
import ExpenseRow from '@/pages/TripDetail/components/ExpenseRow';
import Settlements from '@/pages/TripDetail/components/Settlements';
import { useTripPeople } from '@/pages/TripDetail/hooks/useTripPeople';
import { useExpenseBalance, useTripExpenses } from '@/services/tripExpenses/queries';
import type { ExpenseBalance, TripExpense } from '@/services/tripExpenses/types';
import type { Trip } from '@/services/trips/types';
import { formatMoney } from '@/utils/money';
import { canEditTrip } from '@/utils/tripPermissions';

interface ExpensesTabProps {
  trip: Trip;
}

/** O back manda só os ids no acerto de contas: os nomes vêm das pessoas da viagem. */
function withNames(balance: ExpenseBalance, names: Map<string, string>): ExpenseBalance {
  function nameOf(id: string) {
    return names.get(id) ?? 'Alguém';
  }

  return {
    ...balance,
    balances: balance.balances.map((person) => ({ ...person, name: nameOf(person.userId) })),
    settlements: balance.settlements.map((item) => ({
      ...item,
      fromName: nameOf(item.from),
      toName: nameOf(item.to),
    })),
  };
}

/** "Você tem a receber R$ 460,00" / "Você deve…" / "Você está quite" (saldo da API). */
function myBalanceLabel(balance: ExpenseBalance, myId: string | undefined) {
  const net = balance.balances.find((person) => person.userId === myId)?.net ?? 0;

  if (net > 0) {
    return { label: 'Você tem a receber', value: formatMoney(net, balance.currency) };
  }

  return net < 0
    ? { label: 'Você deve', value: formatMoney(-net, balance.currency) }
    : { label: 'Você está quite', value: formatMoney(0, balance.currency) };
}

/** Aba Despesas: o total do grupo, o seu saldo, a lista e o acerto de contas. */
function ExpensesTab({ trip }: ExpensesTabProps) {
  const expenses = useTripExpenses(trip.id);
  const balance = useExpenseBalance(trip.id);
  const people = useTripPeople(trip);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<TripExpense | null>(null);
  const canEdit = canEditTrip(trip.role);
  const names = new Map(people.people.map((person) => [person.userId, person.name]));
  const me = people.people.find((person) => person.isYou);
  const error = expenses.error ?? balance.error;

  function renderContent() {
    if (expenses.isPending || balance.isPending || people.isPending) {
      return <Skeleton aria-label="Carregando despesas" className="h-48 rounded-lg" />;
    }

    if (error || !balance.data) {
      return (
        <ErrorState
          error={error}
          onRetry={() => {
            void expenses.refetch();
            void balance.refetch();
          }}
          retrying={expenses.isFetching || balance.isFetching}
        />
      );
    }

    const mine = myBalanceLabel(balance.data, me?.userId);
    const list = expenses.data ?? [];

    return (
      <m.div variants={fade} initial="hidden" animate="visible" className="flex flex-col gap-xl">
        <dl className="m-0 grid grid-cols-2 gap-md">
          <div className="flex flex-col gap-1">
            <dt className="text-on-surface-muted type-body-sm">Total gasto pelo grupo</dt>
            <dd className="m-0 type-number sm:type-number-lg">
              {formatMoney(balance.data.total, balance.data.currency)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-on-surface-muted type-body-sm">{mine.label}</dt>
            <dd className="m-0 type-number sm:type-number-lg">{mine.value}</dd>
          </div>
        </dl>
        {list.length === 0 ? (
          <EmptyState
            message={
              canEdit
                ? 'Nenhuma despesa ainda. Quem pagar algo registra aqui, e a divisão sai sozinha.'
                : 'Nenhuma despesa ainda.'
            }
          />
        ) : (
          <m.ul
            variants={staggerList}
            initial="hidden"
            animate="visible"
            aria-label="Despesas"
            className="m-0 flex list-none flex-col divide-y divide-outline rounded-lg bg-surface-raised p-xs"
          >
            <AnimatePresence>
              {list.map((expense, index) => (
                <m.li
                  key={expense.id}
                  custom={index}
                  variants={listItem}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="overflow-hidden"
                >
                  <ExpenseRow
                    expense={expense}
                    currency={trip.currency}
                    names={names}
                    onEdit={canEdit ? () => setEditing(expense) : undefined}
                  />
                </m.li>
              ))}
            </AnimatePresence>
          </m.ul>
        )}
        <Settlements balance={withNames(balance.data, names)} />
      </m.div>
    );
  }

  return (
    <section aria-labelledby="despesas" className="flex flex-col gap-lg">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-md">
        <h2 id="despesas" className="m-0 type-headline-lg">
          Despesas
        </h2>
        {canEdit && (
          <Button onClick={() => setAdding(true)} disabled={people.isPending}>
            <Plus size={18} strokeWidth={1.75} aria-hidden />
            Adicionar despesa
          </Button>
        )}
      </div>
      {renderContent()}
      {canEdit && !people.isPending && (
        <ExpenseDialog
          open={adding || editing !== null}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
          trip={trip}
          people={people.people}
          expense={editing}
        />
      )}
    </section>
  );
}

export default ExpensesTab;
