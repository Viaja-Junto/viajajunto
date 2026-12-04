import { useNavigate, useSearchParams } from 'react-router';
import { INVITE_CODE_PARAM, tripPath } from '@/constants/routes';
import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import { joinTripBodySchema } from '@/services/trips/schemas';
import { useJoinTrip } from '@/services/trips/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

/** Textos do convite: a API responde em inglês, então cada status vira uma frase daqui. */
const JOIN_ERRORS: Record<number, string> = {
  404: 'Não encontramos viagem com esse código. Confira com quem te convidou.',
  409: 'Você já faz parte dessa viagem.',
};

function joinErrorMessage(error: unknown) {
  const status = error instanceof ApiError ? error.status : null;
  return (status !== null && JOIN_ERRORS[status]) || getErrorMessage(error);
}

/** Entrar numa viagem pelo código. O link de convite já traz o código na URL. */
function useJoinTripForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const form = useZodForm(joinTripBodySchema, {
    defaultValues: { code: searchParams.get(INVITE_CODE_PARAM) ?? '' },
  });
  const join = useJoinTrip();

  const onSubmit = form.handleSubmit((values) =>
    join.mutate(values, {
      onSuccess: (trip) => {
        toast(`Você entrou em ${trip.name}`);
        void navigate(tripPath(trip.id));
      },
    })
  );

  return {
    form,
    onSubmit,
    submitting: join.isPending,
    errorMessage: join.isError ? joinErrorMessage(join.error) : null,
  };
}

export { useJoinTripForm };
