import { useState } from 'react';
import { Controller, useController } from 'react-hook-form';
import { Pencil } from 'lucide-react';
import Button from '@/components/Button';
import DateRangeField from '@/components/DateRangeField';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextAreaField from '@/components/TextAreaField';
import TextField from '@/components/TextField';
import { CURRENCIES } from '@/constants/currencies';
import DeleteTripDialog from '@/pages/TripDetail/components/DeleteTripDialog';
import { useEditTripForm } from '@/pages/TripDetail/components/EditTripDialog/hooks/useEditTripForm';
import { tripStatusSchema } from '@/services/trips/schemas';
import type { Trip } from '@/services/trips/types';
import { STATUS_LABELS } from '@/utils/tripLabels';

const CURRENCY_OPTIONS = CURRENCIES.map(({ code, label }) => ({ value: code, label }));
const STATUS_OPTIONS = tripStatusSchema.options.map((status) => ({
  value: status,
  label: STATUS_LABELS[status],
}));
const DATE_LABELS = { start: 'Ida', end: 'Volta' };

interface EditTripFormProps {
  trip: Trip;
  onClose: () => void;
  onDelete: () => void;
}

function EditTripForm({ trip, onClose, onDelete }: EditTripFormProps) {
  const { form, onSubmit, submitting, errorMessage } = useEditTripForm(trip, onClose);
  const { errors } = form.formState;
  const startDate = useController({ control: form.control, name: 'startDate' });
  const endDate = useController({ control: form.control, name: 'endDate' });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Nome da viagem"
        autoComplete="off"
        error={errors.name?.message}
        {...form.register('name')}
      />
      <TextAreaField
        label="Descrição"
        hint="Opcional"
        error={errors.description?.message}
        {...form.register('description')}
      />
      <DateRangeField
        labels={DATE_LABELS}
        hint="Opcional"
        value={{ start: startDate.field.value ?? '', end: endDate.field.value ?? '' }}
        onChange={({ start, end }) => {
          startDate.field.onChange(start);
          endDate.field.onChange(end);
        }}
        onBlur={() => {
          startDate.field.onBlur();
          endDate.field.onBlur();
        }}
        errors={{
          start: startDate.fieldState.error?.message,
          end: endDate.fieldState.error?.message,
        }}
      />
      <div className="grid gap-md sm:grid-cols-2">
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <SelectField
              label="Status"
              options={STATUS_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          control={form.control}
          name="currency"
          render={({ field }) => (
            <SelectField
              label="Moeda"
              options={CURRENCY_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </div>
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:items-center">
        <Button variant="ghost" className="h-11 px-5 text-error sm:mr-auto" onClick={onDelete}>
          Apagar viagem
        </Button>
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          Salvar
        </Button>
      </div>
    </form>
  );
}

interface EditTripButtonProps {
  trip: Trip;
}

/** "Editar viagem" (só o dono): nome, descrição, datas, status e moeda, e apagar a viagem. */
function EditTripButton({ trip }: EditTripButtonProps) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <>
      <Button variant="soft" onClick={() => setEditing(true)}>
        <Pencil size={18} strokeWidth={1.75} aria-hidden />
        Editar viagem
      </Button>
      <Dialog open={editing} onClose={() => setEditing(false)} title="Editar viagem">
        <EditTripForm
          trip={trip}
          onClose={() => setEditing(false)}
          onDelete={() => {
            setEditing(false);
            setDeleting(true);
          }}
        />
      </Dialog>
      <DeleteTripDialog trip={trip} open={deleting} onClose={() => setDeleting(false)} />
    </>
  );
}

export default EditTripButton;
