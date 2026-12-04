import type { z } from 'zod';
import type {
  createDestinationReviewBodySchema,
  createSpotReviewBodySchema,
  destinationReviewSchema,
  reviewBodySchema,
  reviewFormSchema,
  spotReviewBodySchema,
  spotReviewSchema,
} from '@/services/reviews/schemas';

type SpotReview = z.infer<typeof spotReviewSchema>;
type DestinationReview = z.infer<typeof destinationReviewSchema>;
type ReviewBody = z.infer<typeof reviewBodySchema>;
type SpotReviewBody = z.infer<typeof spotReviewBodySchema>;
type CreateSpotReviewBody = z.infer<typeof createSpotReviewBodySchema>;
type CreateDestinationReviewBody = z.infer<typeof createDestinationReviewBodySchema>;
type ReviewForm = z.infer<typeof reviewFormSchema>;

/** Onde a avaliação fica: ponto turístico ou destino. */
type ReviewTarget = 'spot' | 'destination';

export type {
  CreateDestinationReviewBody,
  CreateSpotReviewBody,
  DestinationReview,
  ReviewBody,
  ReviewForm,
  ReviewTarget,
  SpotReview,
  SpotReviewBody,
};
