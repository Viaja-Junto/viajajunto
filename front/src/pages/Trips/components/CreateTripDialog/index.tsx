import { Controller, useController } from 'react-hook-form';
import Button from '@/components/Button';
import DateRangeField from '@/components/DateRangeField';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextField from '@/components/TextField';
import { CURRENCIES } from '@/constants/currencies';
import { useCreateTripForm } from '@/pages/Trips/components/CreateTripDialog/hooks/useCreateTripForm';
import type { Trip } from '@/services/trips/types';

const DATE_LABELS = { start: 'Ida', end: 'Volta' };

const CURRENCY_OPTIONS = CURRENCIES.map(({ code, label }) => ({ value: code, label }));

interface CreateTripFormProps {
  onCancel: () => void;
  onCreated: (trip: Trip) => void;
}

function CreateTripForm({ onCancel, onCreated }: CreateTripFormProps) {
  const { form, onSubmit, submitting, errorMessage } = useCreateTripForm(onCreated);
  const { errors } = form.formState;
  const startDate = useController({ control: form.control, name: 'startDate' });
  const endDate = useController({ control: form.control, name: 'endDate' });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Nome da viagem"
        placeholder="Férias no Sul"
        autoComplete="off"
        error={errors.name?.message}
        {...form.register('name')}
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
      <Controller
        control={form.control}
        name="currency"
        render={({ field, fieldState }) => (
          <SelectField
            label="Moeda"
            options={CURRENCY_OPTIONS}
            hint="Orçamento e despesas da viagem ficam nesta moeda."
            value={field.value ?? ''}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          Criar viagem
        </Button>
      </div>
    </form>
  );
}

interface CreateTripDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: (trip: Trip) => void;
}

/** "Nova viagem": nome, datas e moeda. Membros, roteiro e orçamento vêm depois, na viagem. */
function CreateTripDialog({ open, onClose, onCreated }: CreateTripDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nova viagem"
      description="Dê um nome agora. Datas e moeda podem mudar depois."
    >
      <CreateTripForm onCancel={onClose} onCreated={onCreated} />
    </Dialog>
  );
}

export default CreateTripDialog;
