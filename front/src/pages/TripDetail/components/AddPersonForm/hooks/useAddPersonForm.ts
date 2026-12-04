import { useState } from 'react';
import { z } from 'zod';
import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import type { CurrentUser } from '@/services/auth/types';
import { memberPermissionSchema } from '@/services/tripMembers/schemas';
import { useAddMember } from '@/services/tripMembers/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

/** Só da tela: a pessoa escolhida na busca e o papel dela. */
const addPersonFormSchema = z.object({
  userId: z.string().min(1, 'Escolha alguém da lista.'),
  permission: memberPermissionSchema,
});

function addPersonErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) {
    return 'Essa pessoa já está na viagem.';
  }

  return getErrorMessage(error);
}

/** "Adicionar pelo nome": busca a pessoa, escolhe o papel e coloca direto na viagem. */
function useAddPersonForm(tripId: string) {
  const form = useZodForm(addPersonFormSchema, {
    defaultValues: { userId: '', permission: 'VIEWER' },
  });
  // O formulário guarda só o id; o campo de busca precisa da pessoa para mostrar o nome.
  const [person, setPerson] = useState<CurrentUser | null>(null);
  const add = useAddMember(tripId);

  const onSubmit = form.handleSubmit((values) =>
    add.mutate(values, {
      onSuccess: () => {
        toast(`${person?.name ?? 'A pessoa'} entrou na viagem`);
        setPerson(null);
        form.reset({ userId: '', permission: values.permission });
      },
    })
  );

  function choose(next: CurrentUser | null) {
    setPerson(next);
    add.reset();
    form.setValue('userId', next?.id ?? '', { shouldValidate: next !== null });
  }

  return {
    form,
    person,
    choose,
    onSubmit,
    submitting: add.isPending,
    errorMessage: add.isError ? addPersonErrorMessage(add.error) : null,
  };
}

export { useAddPersonForm };
