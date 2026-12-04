import type { z } from 'zod';
import type { updateUserBodySchema, visitedCountrySchema } from '@/services/users/schemas';

type UpdateUserBody = z.infer<typeof updateUserBodySchema>;
type VisitedCountry = z.infer<typeof visitedCountrySchema>;

export type { UpdateUserBody, VisitedCountry };
