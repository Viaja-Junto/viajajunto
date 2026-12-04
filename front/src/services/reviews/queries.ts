import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { destinationKeys } from '@/services/destinations/queries';
import {
  createDestinationReview,
  createSpotReview,
  deleteDestinationReview,
  deleteSpotReview,
  getUserSpotReview,
  listDestinationReviews,
  updateDestinationReview,
  updateSpotReview,
} from '@/services/reviews';
import type { ReviewTarget, SpotReviewBody } from '@/services/reviews/types';
import { touristSpotKeys } from '@/services/touristSpots/queries';

const reviewKeys = {
  all: ['reviews'] as const,
  userSpot: (spotId: string, userId: string) =>
    [...reviewKeys.all, 'spot', spotId, userId] as const,
  destination: (destinationId: string) =>
    [...reviewKeys.all, 'destination', destinationId] as const,
};

/** O que a tela mostra da avaliação de quem está logado. */
interface OwnReview {
  id: string;
  rating: number;
  comment: string | null;
  /** Dia da visita (só no ponto turístico). */
  visitedAt: string | null;
}

/** A avaliação de quem está logado num ponto. `null` se ainda não avaliou. */
function useOwnSpotReview(spotId: string, userId: string | undefined) {
  return useQuery({
    queryKey: reviewKeys.userSpot(spotId, userId ?? ''),
    queryFn: ({ signal }) => getUserSpotReview(spotId, userId ?? '', signal),
    select: (page): OwnReview | null => page.data[0] ?? null,
    enabled: userId !== undefined,
  });
}

/** A avaliação mais recente de quem está logado num destino. `null` se ainda não avaliou. */
function useOwnDestinationReview(destinationId: string, userId: string | undefined) {
  return useQuery({
    queryKey: reviewKeys.destination(destinationId),
    queryFn: ({ signal }) => listDestinationReviews(destinationId, signal),
    select: (page): OwnReview | null => {
      const review = page.data.find((item) => item.userId === userId);
      return review ? { ...review, visitedAt: null } : null;
    },
    enabled: userId !== undefined,
  });
}

/** Avaliação nova ou mudada muda a nota média, as recentes e os rankings do lugar. */
function useInvalidateReviews() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: reviewKeys.all }),
      queryClient.invalidateQueries({ queryKey: touristSpotKeys.all }),
      queryClient.invalidateQueries({ queryKey: destinationKeys.all }),
    ]);
}

interface SaveReviewInput {
  /** Avaliação que já existe: edita. Sem ela, cria. */
  reviewId: string | null;
  body: SpotReviewBody;
}

/** Cria ou edita a avaliação de quem está logado num ponto ou destino. */
function useSaveReview(target: ReviewTarget, placeId: string) {
  const invalidate = useInvalidateReviews();

  return useMutation({
    mutationFn: async ({ reviewId, body }: SaveReviewInput): Promise<unknown> => {
      if (target === 'spot') {
        return reviewId
          ? updateSpotReview(reviewId, body)
          : createSpotReview({ ...body, touristSpotId: placeId });
      }

      // Destino não tem dia da visita.
      const { visitedAt: _visitedAt, ...destinationBody } = body;
      return reviewId
        ? updateDestinationReview(reviewId, destinationBody)
        : createDestinationReview({ ...destinationBody, destinationId: placeId });
    },
    onSuccess: invalidate,
  });
}

function useDeleteReview(target: ReviewTarget) {
  const invalidate = useInvalidateReviews();

  return useMutation({
    mutationFn: (reviewId: string) =>
      target === 'spot' ? deleteSpotReview(reviewId) : deleteDestinationReview(reviewId),
    onSuccess: invalidate,
  });
}

export type { OwnReview };
export { reviewKeys, useDeleteReview, useOwnDestinationReview, useOwnSpotReview, useSaveReview };
