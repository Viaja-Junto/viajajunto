import { Controller } from 'react-hook-form';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import { useReviewForm } from '@/components/MyReview/components/ReviewDialog/hooks/useReviewForm';
import StarRatingField from '@/components/StarRatingField';
import TextAreaField from '@/components/TextAreaField';
import type { OwnReview } from '@/services/reviews/queries';
import type { ReviewTarget } from '@/services/reviews/types';

interface ReviewFormProps {
  target: ReviewTarget;
  placeId: string;
  review: OwnReview | null;
  onClose: () => void;
}

function ReviewForm({ target, placeId, review, onClose }: ReviewFormProps) {
  const { form, onSubmit, submitting, errorMessage } = useReviewForm({
    target,
    placeId,
    review,
    onSaved: onClose,
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <Controller
        control={form.control}
        name="rating"
        render={({ field, fieldState }) => (
          <StarRatingField
            legend="Nota"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <TextAreaField
        label="Comentário"
        hint="Opcional. O que valeu a pena, o que evitar."
        rows={4}
        error={form.formState.errors.comment?.message}
        {...form.register('comment')}
      />
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          {review ? 'Salvar' : 'Publicar avaliação'}
        </Button>
      </div>
    </form>
  );
}

interface ReviewDialogProps extends ReviewFormProps {
  open: boolean;
  placeName: string;
}

/** Diálogo para escrever ou editar a avaliação de um lugar. */
function ReviewDialog({ open, onClose, placeName, ...props }: ReviewDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={props.review ? 'Editar avaliação' : 'Avaliar'}
      description={`Como foi em ${placeName}? A nota entra na média que todo mundo vê.`}
    >
      <ReviewForm {...props} onClose={onClose} />
    </Dialog>
  );
}

export default ReviewDialog;
