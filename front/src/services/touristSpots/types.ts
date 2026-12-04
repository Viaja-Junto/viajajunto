import type { z } from 'zod';
import type {
  searchSpotsQuerySchema,
  spotCategorySchema,
  touristSpotDetailsSchema,
  touristSpotSchema,
} from '@/services/touristSpots/schemas';

type SpotCategory = z.infer<typeof spotCategorySchema>;
type TouristSpot = z.infer<typeof touristSpotSchema>;
type SearchSpotsQuery = z.infer<typeof searchSpotsQuerySchema>;
type TouristSpotDetails = z.infer<typeof touristSpotDetailsSchema>;

export type { SearchSpotsQuery, SpotCategory, TouristSpot, TouristSpotDetails };
