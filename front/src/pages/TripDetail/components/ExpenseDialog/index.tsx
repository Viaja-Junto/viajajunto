import { Controller, useWatch } from 'react-hook-form';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextField from '@/components/TextField';
import ExactSplitFields from '@/pages/TripDetail/components/ExpenseDialog/components/ExactSplitFields';
import SplitTypeField from '@/pages/TripDetail/components/ExpenseDialog/components/SplitTypeField';
import { useExpenseForm } from '@/pages/TripDetail/components/ExpenseDialog/hooks/useExpenseForm';
import PeoplePicker from '@/pages/TripDetail/components/PeoplePicker';
import type { TripExpense } from '@/services/tripExpenses/types';
import type { Trip } from '@/services/trips/types';
import { stayDayOptions, withCurrentOption } from '@/utils/activities';
import type { TripPerson } from '@/utils/tripPeople';

interface ExpenseFormProps {
  trip: Trip;
  people: TripPerson[];
  /** Despesa em edição; sem ela, cria uma nova. */
  expense: TripExpense | null;
  onClose: () => void;
}

function ExpenseForm({ trip, people, expense, onClose }: ExpenseFormProps) {
  const me = people.find((person) => person.isYou);
  const { form, onSubmit, submitting, errorMessage } = useExpenseForm({
    tripId: trip.id,
    peopleIds: people.map((person) => person.userId),
    myId: me?.userId,
    expense,
    onSaved: onClose,
  });
  // A API não apaga o dia de uma despesa: na edição, "sem dia" só aparece se já era.
  const noDay = expense?.spentOn ? [] : [{ value: '', label: 'Sem dia' }];
  const { errors } = form.formState;
  const splitType = useWatch({ control: form.control, name: 'splitType' });
  const spentOn = expense?.spentOn?.slice(0, 10) ?? '';
  const days = withCurrentOption(stayDayOptions(trip.startDate, trip.endDate), spentOn, spentOn);
  const payerOptions = people.map((person) => ({
    value: person.userId,
    label: person.isYou ? `${person.name} (você)` : person.name,
  }));

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Descrição"
        placeholder="Jantar no Mercado Público"
        autoComplete="off"
        error={errors.description?.message}
        {...form.register('description')}
      />
      <div className="grid gap-md sm:grid-cols-2">
        <TextField
          label="Valor"
          inputMode="decimal"
          placeholder="0,00"
          hint={`Em ${trip.currency}.`}
          error={errors.amount?.message}
          {...form.register('amount')}
        />
        <Controller
          control={form.control}
          name="payerId"
          render={({ field, fieldState }) => (
            <SelectField
              label="Quem pagou"
              options={payerOptions}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>
      <div className="grid gap-md sm:grid-cols-2">
        {days.length > 0 && (
          <Controller
            control={form.control}
            name="spentOn"
            render={({ field }) => (
              <SelectField
                label="Dia"
                hint="Opcional"
                options={[...noDay, ...days]}
                placeholder="Sem dia"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        )}
      </div>
      <Controller
        control={form.control}
        name="splitType"
        render={({ field }) => <SplitTypeField value={field.value} onChange={field.onChange} />}
      />
      {splitType === 'EXACT' ? (
        <ExactSplitFields
          people={people}
          currency={trip.currency}
          control={form.control}
          register={form.register}
          error={errors.shares?.root?.message ?? errors.shares?.message}
        />
      ) : (
        <Controller
          control={form.control}
          name="participantIds"
          render={({ field, fieldState }) => (
            <PeoplePicker
              legend="Dividir igual entre"
              people={people}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
      )}
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          {expense ? 'Salvar' : 'Adicionar despesa'}
        </Button>
      </div>
    </form>
  );
}

interface ExpenseDialogProps extends ExpenseFormProps {
  open: boolean;
}

/** "Adicionar despesa" ou "Editar despesa": quanto foi, quem pagou e com quem dividir. */
function ExpenseDialog({ open, onClose, trip, people, expense }: ExpenseDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={expense ? 'Editar despesa' : 'Adicionar despesa'}
      description={
        expense
          ? 'Mude o que precisar. Os saldos e o acerto de contas se refazem na hora.'
          : 'Registre o que alguém pagou e como dividir: igual entre quem você marcar, ou um valor para cada um.'
      }
    >
      <ExpenseForm trip={trip} people={people} expense={expense} onClose={onClose} />
    </Dialog>
  );
}

export default ExpenseDialog;
