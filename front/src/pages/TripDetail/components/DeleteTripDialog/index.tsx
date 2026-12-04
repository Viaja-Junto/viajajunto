import { useNavigate } from 'react-router';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { ROUTES } from '@/constants/routes';
import { useDeleteTrip } from '@/services/trips/queries';
import type { Trip } from '@/services/trips/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

interface DeleteTripDialogProps {
  trip: Trip;
  open: boolean;
  onClose: () => void;
}

/** Confirma antes de apagar: some tudo da viagem, para todo mundo, sem volta. */
function DeleteTripDialog({ trip, open, onClose }: DeleteTripDialogProps) {
  const navigate = useNavigate();
  const remove = useDeleteTrip(trip.id);

  function handleClose() {
    remove.reset();
    onClose();
  }

  function confirm() {
    remove.mutate(undefined, {
      onSuccess: () => {
        toast('Viagem apagada');
        void navigate(ROUTES.trips, { replace: true });
      },
    });
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Apagar viagem"
      description={`“${trip.name}” some para todo mundo, com o roteiro, as atividades, o orçamento e as despesas. Não dá para desfazer.`}
    >
      <div className="flex flex-col gap-md">
        {remove.isError && <FormAlert>{getErrorMessage(remove.error)}</FormAlert>}
        <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
          <Button variant="ghost" className="h-11 px-5" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="danger" loading={remove.isPending} onClick={confirm}>
            Apagar viagem
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default DeleteTripDialog;
