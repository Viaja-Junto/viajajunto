import { useState } from 'react';
import { useNavigate } from 'react-router';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { ROUTES } from '@/constants/routes';
import { ApiError } from '@/services/api';
import { useDeleteAccount } from '@/services/users/queries';
import { getErrorMessage } from '@/utils/errorMessage';

function deleteErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) {
    return 'Você ainda é dono de alguma viagem. Apague essas viagens antes de apagar a conta.';
  }

  return getErrorMessage(error);
}

interface DeleteAccountProps {
  userId: string;
}

/** "Apagar conta": some com a conta e a pessoa sai. Dono de viagem precisa apagá-las antes. */
function DeleteAccount({ userId }: DeleteAccountProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const remove = useDeleteAccount(userId);

  function close() {
    remove.reset();
    setOpen(false);
  }

  return (
    <section aria-labelledby="apagar-conta" className="flex flex-col items-start gap-sm">
      <h2 id="apagar-conta" className="m-0 type-headline-md">
        Apagar conta
      </h2>
      <p className="m-0 max-w-[40rem] text-on-surface-muted type-body">
        Sua conta, suas avaliações e seus favoritos somem. Viagens que você criou precisam ser
        apagadas antes.
      </p>
      <Button variant="ghost" className="h-11 px-5 text-error" onClick={() => setOpen(true)}>
        Apagar minha conta
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Apagar sua conta"
        description="Não dá para desfazer. Você sai do app e perde o acesso às viagens em que foi convidado."
      >
        <div className="flex flex-col gap-md">
          {remove.isError && <FormAlert>{deleteErrorMessage(remove.error)}</FormAlert>}
          <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
            <Button variant="ghost" className="h-11 px-5" onClick={close}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              loading={remove.isPending}
              onClick={() =>
                remove.mutate(undefined, {
                  onSuccess: () => void navigate(ROUTES.home, { replace: true }),
                })
              }
            >
              Apagar conta
            </Button>
          </div>
        </div>
      </Dialog>
    </section>
  );
}

export default DeleteAccount;
