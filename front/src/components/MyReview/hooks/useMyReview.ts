import { useCurrentUser } from '@/services/auth/queries';
import { useOwnDestinationReview, useOwnSpotReview } from '@/services/reviews/queries';
import type { ReviewTarget } from '@/services/reviews/types';
import { useIsAuthenticated } from '@/stores/useSessionStore';

/** Quem está logado e a avaliação dele no lugar (`null` se ainda não avaliou). */
function useMyReview(target: ReviewTarget, placeId: string) {
  const isAuthenticated = useIsAuthenticated();
  const user = useCurrentUser();
  const userId = user.data?.id;
  const spot = useOwnSpotReview(placeId, target === 'spot' ? userId : undefined);
  const destination = useOwnDestinationReview(
    placeId,
    target === 'destination' ? userId : undefined
  );
  const review = target === 'spot' ? spot : destination;

  return {
    isAuthenticated,
    userId,
    review: review.data,
    isPending: user.isPending || review.isPending,
    error: user.error ?? review.error,
    isFetching: user.isFetching || review.isFetching,
    retry: () => (user.isError ? user.refetch() : review.refetch()),
  };
}

export { useMyReview };
