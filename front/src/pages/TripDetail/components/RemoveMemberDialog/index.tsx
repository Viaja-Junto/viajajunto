import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { useRemoveMember } from '@/services/tripMembers/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import type { TripPerson } from '@/utils/tripPeople';
import { toast } from '@/stores/useToastStore';

interface RemoveMemberDialogProps {
  tripId: string;
  /** Pessoa a remover; `null` fecha o diálogo. */
  person: TripPerson | null;
  onClose: () => void;
}

/** Confirma antes de tirar alguém da viagem: para voltar, só com um novo convite. */
function RemoveMemberDialog({ tripId, person, onClose }: RemoveMemberDialogProps) {
  const remove = useRemoveMember(tripId);

  function handleClose() {
    remove.reset();
    onClose();
  }

  function confirm() {
    if (person?.member) {
      remove.mutate(person.member.id, {
        onSuccess: () => {
          toast(`${person.name} saiu da viagem`);
          handleClose();
        },
      });
    }
  }

  return (
    <Dialog
      open={person !== null}
      onClose={handleClose}
      title="Remover da viagem"
      description={`${person?.name ?? ''} deixa de ver a viagem. Para voltar, precisa de um novo convite.`}
    >
      <div className="flex flex-col gap-md">
        {remove.isError && <FormAlert>{getErrorMessage(remove.error)}</FormAlert>}
        <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
          <Button variant="ghost" className="h-11 px-5" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="danger" loading={remove.isPending} onClick={confirm}>
            Remover
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default RemoveMemberDialog;
