import { useZodForm } from '@/hooks/useZodForm';
import { editStopFormSchema } from '@/services/tripDestinations/schemas';
import { useUpdateTripDestination } from '@/services/tripDestinations/queries';
import type { TripDestination } from '@/services/tripDestinations/types';
import { toDateValue } from '@/utils/date';
import { getErrorMessage } from '@/utils/errorMessage';
import { overlapsTaken, STOP_OVERLAP_MESSAGE, takenDays } from '@/utils/itinerary';
import { toast } from '@/stores/useToastStore';

/** "Editar parada": começa com as datas e a anotação atuais. Campo vazio apaga o valor. */
function useEditStopForm(stop: TripDestination, stops: TripDestination[], onSaved: () => void) {
  const form = useZodForm(editStopFormSchema, {
    defaultValues: {
      arrival: toDateValue(stop.arrival) ?? '',
      departure: toDateValue(stop.departure) ?? '',
      description: stop.description ?? '',
    },
  });
  const update = useUpdateTripDestination();

  const taken = takenDays(stops, stop.id);

  const onSubmit = form.handleSubmit((values) => {
    if (overlapsTaken(values.arrival, values.departure, taken)) {
      form.setError('departure', { message: STOP_OVERLAP_MESSAGE });
      return;
    }

    update.mutate(
      {
        stopId: stop.id,
        body: {
          arrival: values.arrival ?? null,
          departure: values.departure ?? null,
          description: values.description || null,
        },
      },
      {
        onSuccess: () => {
          toast('Parada salva');
          onSaved();
        },
      }
    );
  });

  return {
    form,
    taken,
    onSubmit,
    submitting: update.isPending,
    errorMessage: update.isError ? getErrorMessage(update.error) : null,
  };
}

export { useEditStopForm };
