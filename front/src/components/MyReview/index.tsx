import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Pencil, Star, Trash2 } from 'lucide-react';
import Button from '@/components/Button';
import { buttonClasses } from '@/components/Button/styles';
import ErrorState from '@/components/ErrorState';
import DeleteReviewDialog from '@/components/MyReview/components/DeleteReviewDialog';
import ReviewDialog from '@/components/MyReview/components/ReviewDialog';
import { useMyReview } from '@/components/MyReview/hooks/useMyReview';
import SkeletonText from '@/components/SkeletonText';
import Stars from '@/components/Stars';
import { ROUTES } from '@/constants/routes';
import type { ReviewTarget } from '@/services/reviews/types';
import { formatShortDate } from '@/utils/calendar';
import { withRedirect } from '@/utils/redirect';

const INVITE: Record<ReviewTarget, string> = {
  spot: 'Já esteve aqui? Conte para a turma como foi.',
  destination:
    'Concluiu uma viagem que passou por aqui? Conte como foi. Só quem já esteve com uma viagem concluída pode avaliar.',
};

interface MyReviewProps {
  target: ReviewTarget;
  placeId: string;
  placeName: string;
  /** Quem cadastrou o lugar (`createdBy`). No ponto, essa pessoa não pode avaliar. */
  createdBy?: string | null;
}

/**
 * "Sua avaliação" na página do lugar: convida a avaliar, ou mostra a avaliação de quem está
 * logado com "Editar" e "Apagar". Sem login, leva para entrar e voltar aqui.
 */
function MyReview({ target, placeId, placeName, createdBy }: MyReviewProps) {
  const { pathname } = useLocation();
  const state = useMyReview(target, placeId);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!state.isAuthenticated) {
    return (
      <div className="flex flex-col items-start gap-sm">
        <p className="m-0 text-on-surface-muted type-body">{INVITE[target]}</p>
        <Link to={withRedirect(ROUTES.login, pathname)} className={buttonClasses('soft')}>
          Entrar para avaliar
        </Link>
      </div>
    );
  }

  if (state.error) {
    return <ErrorState error={state.error} onRetry={state.retry} retrying={state.isFetching} />;
  }

  if (state.isPending || state.review === undefined) {
    return (
      <div className="flex flex-col gap-sm">
        <SkeletonText typography="type-body" className="w-2/3" />
        <SkeletonText typography="type-body" className="w-32" />
      </div>
    );
  }

  if (target === 'spot' && createdBy && createdBy === state.userId) {
    return (
      <p className="m-0 text-on-surface-muted type-body">
        Você cadastrou este ponto, então quem avalia são os outros viajantes.
      </p>
    );
  }

  const { review } = state;

  return (
    <>
      {review ? (
        <div className="flex flex-col gap-xs">
          <Stars rating={review.rating} size={18} />
          {review.comment && <p className="m-0 text-on-surface type-body">{review.comment}</p>}
          {review.visitedAt && (
            <p className="m-0 text-on-surface-muted type-body-sm">
              {`Visitou em ${formatShortDate(review.visitedAt)}`}
            </p>
          )}
          <div className="-ml-3 flex flex-wrap gap-xs">
            <Button variant="ghost" className="h-11 px-3" onClick={() => setEditing(true)}>
              <Pencil size={18} strokeWidth={1.75} aria-hidden />
              Editar
            </Button>
            <Button variant="ghost" className="h-11 px-3" onClick={() => setDeleting(true)}>
              <Trash2 size={18} strokeWidth={1.75} aria-hidden />
              Apagar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-sm">
          <p className="m-0 text-on-surface-muted type-body">{INVITE[target]}</p>
          <Button variant="soft" onClick={() => setEditing(true)}>
            <Star size={18} strokeWidth={1.75} aria-hidden />
            Avaliar
          </Button>
        </div>
      )}
      <ReviewDialog
        open={editing}
        onClose={() => setEditing(false)}
        target={target}
        placeId={placeId}
        placeName={placeName}
        review={review}
      />
      {review && (
        <DeleteReviewDialog
          target={target}
          reviewId={review.id}
          open={deleting}
          onClose={() => setDeleting(false)}
        />
      )}
    </>
  );
}

export default MyReview;
