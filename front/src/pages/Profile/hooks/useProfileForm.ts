import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import type { CurrentUser } from '@/services/auth/types';
import { updateUserBodySchema } from '@/services/users/schemas';
import { useUpdateProfile } from '@/services/users/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

function profileErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) {
    return 'Esse e-mail já é de outra conta.';
  }

  return getErrorMessage(error);
}

/** "Seus dados": nome e e-mail, a partir da conta atual. */
function useProfileForm(user: CurrentUser) {
  const form = useZodForm(updateUserBodySchema, {
    defaultValues: { name: user.name, email: user.email },
  });
  const update = useUpdateProfile(user.id);

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(values, {
      // Sem `form.reset(values)` aqui: com o React Compiler, o reset faz o formulário esquecer os
      // campos registrados, e as próximas edições eram ignoradas (salvava sempre o mesmo nome).
      onSuccess: () => toast('Dados salvos'),
    })
  );

  return {
    form,
    onSubmit,
    saving: update.isPending,
    errorMessage: update.isError ? profileErrorMessage(update.error) : null,
  };
}

export { useProfileForm };
