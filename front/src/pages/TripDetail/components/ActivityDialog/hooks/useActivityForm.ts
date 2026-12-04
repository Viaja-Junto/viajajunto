import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import { addActivityFormSchema } from '@/services/tripActivities/schemas';
import { useCreateTripActivity, useUpdateTripActivity } from '@/services/tripActivities/queries';
import type { TripActivity } from '@/services/tripActivities/types';
import { fromActivityDateTime, toActivityDateTime } from '@/utils/activities';
import { getErrorMessage } from '@/utils/errorMessage';
import { parseCost } from '@/utils/money';
import { toast } from '@/stores/useToastStore';

/** O horário escolhido caiu fora da estadia (a API compara em UTC: perto da meia-noite). */
const OUTSIDE_STAY_MESSAGE = 'Esse horário cai fora da estadia nessa parada. Escolha outro.';

function activityErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 422) {
    return OUTSIDE_STAY_MESSAGE;
  }

  return getErrorMessage(error);
}

function defaultValues(activity: TripActivity | null) {
  if (!activity) {
    return { touristSpotId: '', day: '', time: '', duration: '', cost: '' };
  }

  return {
    touristSpotId: activity.touristSpotId,
    ...fromActivityDateTime(activity.dateTime),
    duration: activity.durationMinutes === null ? '' : String(activity.durationMinutes),
    cost: activity.expectedCost === null ? '' : String(activity.expectedCost).replace('.', ','),
  };
}

interface UseActivityFormOptions {
  tripDestinationId: string;
  /** Atividade em edição. Sem ela, o formulário cria uma nova. */
  activity: TripActivity | null;
  onSaved: () => void;
}

/**
 * "Adicionar atividade" ou "Editar atividade": monta o corpo da API a partir dos campos de texto.
 * Na edição, o ponto turístico não muda, e campo vazio apaga o valor.
 */
function useActivityForm({ tripDestinationId, activity, onSaved }: UseActivityFormOptions) {
  const initial = defaultValues(activity);
  const form = useZodForm(addActivityFormSchema, { defaultValues: initial });
  const create = useCreateTripActivity(tripDestinationId);
  const update = useUpdateTripActivity(tripDestinationId);
  const mutation = activity ? update : create;

  function confirm(message: string) {
    return () => {
      toast(message);
      onSaved();
    };
  }

  const onSubmit = form.handleSubmit(({ touristSpotId, day, time, duration, cost }) => {
    const dateTime = toActivityDateTime(day, time);
    const durationMinutes = duration ? Number(duration) : undefined;
    const expectedCost = parseCost(cost);

    if (activity) {
      update.mutate(
        {
          activityId: activity.id,
          body: {
            dateTime: dateTime ?? null,
            durationMinutes: durationMinutes ?? null,
            expectedCost: expectedCost ?? null,
          },
        },
        { onSuccess: confirm('Atividade salva') }
      );
      return;
    }

    create.mutate(
      { tripDestinationId, touristSpotId, dateTime, durationMinutes, expectedCost },
      { onSuccess: confirm('Atividade adicionada') }
    );
  });

  return {
    form,
    /** Valores do começo: na edição, entram nas listas mesmo fora das opções (ex.: 10:15). */
    initial,
    onSubmit,
    submitting: mutation.isPending,
    errorMessage: mutation.isError ? activityErrorMessage(mutation.error) : null,
  };
}

export { useActivityForm };
