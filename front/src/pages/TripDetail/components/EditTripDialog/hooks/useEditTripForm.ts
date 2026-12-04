import { useZodForm } from '@/hooks/useZodForm';
import { editTripBodySchema } from '@/services/trips/schemas';
import { useUpdateTrip } from '@/services/trips/queries';
import type { Trip } from '@/services/trips/types';
import { toDateValue } from '@/utils/date';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

/** "Editar viagem": começa com os dados atuais e manda tudo de volta. */
function useEditTripForm(trip: Trip, onSaved: () => void) {
  const form = useZodForm(editTripBodySchema, {
    defaultValues: {
      name: trip.name,
      description: trip.description ?? '',
      startDate: toDateValue(trip.startDate) ?? '',
      endDate: toDateValue(trip.endDate) ?? '',
      status: trip.status,
      currency: trip.currency,
    },
  });
  const update = useUpdateTrip(trip.id);

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: () => {
        toast('Viagem salva');
        onSaved();
      },
    })
  );

  return {
    form,
    onSubmit,
    submitting: update.isPending,
    errorMessage: update.isError ? getErrorMessage(update.error) : null,
  };
}

export { useEditTripForm };
