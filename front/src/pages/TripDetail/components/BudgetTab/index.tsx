import { useState } from 'react';
import Button from '@/components/Button';
import FormAlert from '@/components/FormAlert';
import TextField from '@/components/TextField';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { useBudgetForm } from '@/pages/TripDetail/components/BudgetTab/hooks/useBudgetForm';
import BudgetSnapshot from '@/pages/TripDetail/components/BudgetSnapshot';
import { useBudgetSummary, useDeleteBudget, useTripBudget } from '@/services/budgets/queries';
import type { Budget } from '@/services/budgets/types';
import type { Trip } from '@/services/trips/types';
import { formatMoney } from '@/utils/money';
import { toast, toastError } from '@/stores/useToastStore';
import { canEditTrip } from '@/utils/tripPermissions';

interface BudgetFormProps {
  trip: Trip;
  budget: Budget | null;
  onDone: () => void;
}

function BudgetForm({ trip, budget, onDone }: BudgetFormProps) {
  const { form, onSubmit, submitting, errorMessage } = useBudgetForm(trip.id, budget, onDone);
  const remove = useDeleteBudget();

  function handleRemove(id: string) {
    remove.mutate(id, {
      onSuccess: () => {
        toast('Orçamento apagado');
        onDone();
      },
      onError: () => toastError('Não deu para apagar o orçamento. Tente de novo.'),
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-[28rem] flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Quanto o grupo quer gastar"
        inputMode="decimal"
        placeholder="3000"
        hint={`Total da viagem, em ${trip.currency}. Atividades e despesas são comparadas com ele.`}
        error={form.formState.errors.totalValue?.message}
        className="[&_input]:bg-surface-raised"
        {...form.register('totalValue')}
      />
      <div className="flex flex-wrap gap-sm">
        <Button type="submit" loading={submitting}>
          {budget ? 'Salvar orçamento' : 'Definir orçamento'}
        </Button>
        {budget && (
          <Button variant="ghost" className="h-11 px-5" onClick={onDone}>
            Cancelar
          </Button>
        )}
        {budget && (
          <Button
            variant="ghost"
            loading={remove.isPending}
            className="h-11 px-5 text-error sm:ml-auto"
            onClick={() => handleRemove(budget.id)}
          >
            Apagar orçamento
          </Button>
        )}
      </div>
    </form>
  );
}

interface CategoryBreakdownProps {
  tripId: string;
}

/** Planejado por tipo de atividade (como o back calcula): só os tipos com alguma atividade. */
function CategoryBreakdown({ tripId }: CategoryBreakdownProps) {
  const { data } = useBudgetSummary(tripId);
  const rows = (data?.byCategory ?? []).filter((row) => row.planned > 0 || row.count > 0);

  if (!data || rows.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="por-categoria" className="flex flex-col gap-sm">
      <h3 id="por-categoria" className="m-0 type-title">
        Por tipo de atividade
      </h3>
      <ul className="m-0 flex list-none flex-col divide-y divide-outline p-0">
        {rows.map((row) => (
          <li
            key={row.category}
            className="flex items-center justify-between gap-md py-sm type-body-sm"
          >
            <span>{SPOT_CATEGORY_LABEL[row.category]}</span>
            <span className="text-right text-on-surface-muted">
              {`${formatMoney(row.planned, data.currency)} planejado, ${row.count === 1 ? '1 atividade' : `${row.count} atividades`}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface BudgetTabProps {
  trip: Trip;
}

/** Aba Orçamento: o total do grupo (dono e editor definem ou mudam), a barra e o consumo. */
function BudgetTab({ trip }: BudgetTabProps) {
  const canEdit = canEditTrip(trip.role);
  const budget = useTripBudget(trip.id);
  const [editing, setEditing] = useState(false);
  const hasBudget = budget.data !== null && budget.data !== undefined;
  const showForm = canEdit && !budget.isPending && (!hasBudget || editing);

  return (
    <section aria-labelledby="orcamento" className="flex flex-col gap-lg">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-md">
        <h2 id="orcamento" className="m-0 type-headline-lg">
          Orçamento
        </h2>
        {canEdit && hasBudget && !editing && (
          <Button variant="soft" onClick={() => setEditing(true)}>
            Mudar valor
          </Button>
        )}
      </div>
      {showForm ? (
        <BudgetForm trip={trip} budget={budget.data ?? null} onDone={() => setEditing(false)} />
      ) : (
        <BudgetSnapshot tripId={trip.id} canEdit={false} headingLevel="h3" />
      )}
      <CategoryBreakdown tripId={trip.id} />
    </section>
  );
}

export default BudgetTab;
