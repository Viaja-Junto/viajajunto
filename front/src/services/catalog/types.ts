import type { z } from 'zod';
import type { latestReviewSchema, topQuerySchema } from '@/services/catalog/schemas';

type TopQuery = z.infer<typeof topQuerySchema>;
type LatestReview = z.infer<typeof latestReviewSchema>;

export type { LatestReview, TopQuery };
