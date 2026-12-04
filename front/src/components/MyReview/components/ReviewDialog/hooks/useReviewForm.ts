import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import type { OwnReview } from '@/services/reviews/queries';
import { useSaveReview } from '@/services/reviews/queries';
import { reviewFormSchema } from '@/services/reviews/schemas';
import type { ReviewTarget } from '@/services/reviews/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

/** O que a API recusa em cada lugar, no texto da tela (a mensagem dela vem em inglês). */
const REFUSED: Record<ReviewTarget, Record<number, string>> = {
  spot: {
    403: 'Quem cadastrou o ponto não pode avaliá-lo.',
    409: 'Você já avaliou este ponto. Recarregue a página para editar a sua avaliação.',
  },
  destination: {
    403: 'Só quem concluiu uma viagem que passou por este destino pode avaliá-lo.',
  },
};

function reviewErrorMessage(target: ReviewTarget, error: unknown) {
  if (error instanceof ApiError && error.status !== null) {
    return REFUSED[target][error.status] ?? getErrorMessage(error);
  }

  return getErrorMessage(error);
}

interface UseReviewFormOptions {
  target: ReviewTarget;
  placeId: string;
  /** A avaliação que já existe: o formulário começa com ela e salva por cima. */
  review: OwnReview | null;
  onSaved: () => void;
}

/** "Avaliar" ou "Editar avaliação": nota de 1 a 5 e comentário opcional. */
function useReviewForm({ target, placeId, review, onSaved }: UseReviewFormOptions) {
  const form = useZodForm(reviewFormSchema, {
    defaultValues: {
      rating: review?.rating ?? 0,
      comment: review?.comment ?? '',
      visitedAt: review?.visitedAt ?? '',
    },
  });
  const save = useSaveReview(target, placeId);

  const onSubmit = form.handleSubmit(({ rating, comment, visitedAt }) => {
    // Na edição, o comentário vazio é mandado para apagar o que havia; na criação, é omitido.
    const body = {
      rating,
      comment: comment || (review ? '' : undefined),
      visitedAt: visitedAt || undefined,
    };
    save.mutate(
      { reviewId: review?.id ?? null, body },
      {
        onSuccess: () => {
          toast(review ? 'Avaliação salva' : 'Avaliação publicada');
          onSaved();
        },
      }
    );
  });

  return {
    form,
    onSubmit,
    submitting: save.isPending,
    errorMessage: save.isError ? reviewErrorMessage(target, save.error) : null,
  };
}

export { useReviewForm };
