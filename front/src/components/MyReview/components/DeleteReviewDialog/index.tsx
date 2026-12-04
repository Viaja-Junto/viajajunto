import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { useDeleteReview } from '@/services/reviews/queries';
import type { ReviewTarget } from '@/services/reviews/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

interface DeleteReviewDialogProps {
  target: ReviewTarget;
  reviewId: string;
  open: boolean;
  onClose: () => void;
}

/** Confirma antes de apagar a avaliação: a nota sai da média do lugar. */
function DeleteReviewDialog({ target, reviewId, open, onClose }: DeleteReviewDialogProps) {
  const remove = useDeleteReview(target);

  function handleClose() {
    remove.reset();
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Apagar avaliação"
      description="A sua nota sai da média do lugar. Não dá para desfazer."
    >
      <div className="flex flex-col gap-md">
        {remove.isError && <FormAlert>{getErrorMessage(remove.error)}</FormAlert>}
        <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
          <Button variant="ghost" className="h-11 px-5" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            loading={remove.isPending}
            onClick={() =>
              remove.mutate(reviewId, {
                onSuccess: () => {
                  toast('Avaliação apagada');
                  onClose();
                },
              })
            }
          >
            Apagar avaliação
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default DeleteReviewDialog;
