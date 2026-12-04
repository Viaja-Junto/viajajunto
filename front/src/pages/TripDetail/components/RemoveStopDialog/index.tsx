import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { useDeleteTripDestination } from '@/services/tripDestinations/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import type { ItineraryStop } from '@/utils/itinerary';
import { toast } from '@/stores/useToastStore';

interface RemoveStopDialogProps {
  /** Parada a remover; `null` fecha o diálogo. */
  item: ItineraryStop | null;
  onClose: () => void;
}

/** Confirma antes de remover: as atividades da parada saem junto. */
function RemoveStopDialog({ item, onClose }: RemoveStopDialogProps) {
  const remove = useDeleteTripDestination();
  const name = item?.destination.name ?? '';

  function handleClose() {
    remove.reset();
    onClose();
  }

  function confirm() {
    if (item) {
      remove.mutate(item.stop.id, {
        onSuccess: () => {
          toast('Parada removida');
          handleClose();
        },
      });
    }
  }

  return (
    <Dialog
      open={item !== null}
      onClose={handleClose}
      title="Remover parada"
      description={`${name} sai do roteiro, junto com as atividades planejadas para lá.`}
    >
      <div className="flex flex-col gap-md">
        {remove.isError && <FormAlert>{getErrorMessage(remove.error)}</FormAlert>}
        <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
          <Button variant="ghost" className="h-11 px-5" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="danger" loading={remove.isPending} onClick={confirm}>
            Remover parada
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default RemoveStopDialog;
