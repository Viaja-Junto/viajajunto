import { DEFAULT_CURRENCY } from '@/constants/currencies';
import { useZodForm } from '@/hooks/useZodForm';
import { createTripBodySchema } from '@/services/trips/schemas';
import { useCreateTrip } from '@/services/trips/queries';
import type { Trip } from '@/services/trips/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

/** Formulário de nova viagem. Ao criar, avisa quem abriu o diálogo. */
function useCreateTripForm(onCreated: (trip: Trip) => void) {
  const form = useZodForm(createTripBodySchema, {
    defaultValues: { name: '', startDate: '', endDate: '', currency: DEFAULT_CURRENCY },
  });
  const createTrip = useCreateTrip();

  const onSubmit = form.handleSubmit((values) =>
    createTrip.mutate(values, {
      onSuccess: (trip) => {
        toast('Viagem criada');
        onCreated(trip);
      },
    })
  );

  return {
    form,
    onSubmit,
    submitting: createTrip.isPending,
    errorMessage: createTrip.isError ? getErrorMessage(createTrip.error) : null,
  };
}

export { useCreateTripForm };
