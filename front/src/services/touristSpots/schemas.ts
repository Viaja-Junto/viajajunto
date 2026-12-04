import { z } from 'zod';
import { latestReviewSchema, PUBLISHED } from '@/services/catalog/schemas';
import { paginatedSchema } from '@/services/pagination/schemas';

/** Tipos de atividade do catálogo do back (`ActivityType`). */
const spotCategorySchema = z.enum(['TOUR', 'FOOD', 'LODGING', 'TRANSPORT', 'OTHER']);

/**
 * Atividade do catálogo do back (`/activity-catalog`), traduzida para o "ponto turístico" que as
 * telas usam: `type` vira `category` e `location` vira `address`. O catálogo não é moderado.
 */
const touristSpotSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable().optional(),
    type: spotCategorySchema,
    location: z.string().nullable(),
    city: z.string().nullable(),
    country: z.string().nullable(),
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    photoUrl: z.url().nullable(),
    mapsUrl: z.string().nullable().optional(),
    destinationId: z.string().nullable(),
    averageRating: z.number().min(0).max(5).nullable(),
    reviewCount: z.number().int().nonnegative(),
    createdAt: z.iso.datetime(),
  })
  .transform(({ type, location, city, country, description, createdAt, mapsUrl, ...spot }) => ({
    ...PUBLISHED,
    ...spot,
    description: description ?? null,
    category: type,
    address: location,
    city: city ?? '',
    state: null,
    country: country ?? '',
    countryCode: null,
    mapsUrl: mapsUrl ?? null,
    createdAt,
    updatedAt: createdAt,
  }));

const touristSpotPageSchema = paginatedSchema(touristSpotSchema);

/** GET /activity-catalog/:id/details: a atividade com as avaliações mais recentes. */
const touristSpotDetailsSchema = z
  .object({ latestReviews: z.array(latestReviewSchema) })
  .passthrough()
  .transform(({ latestReviews, ...spot }) => ({
    ...touristSpotSchema.parse(spot),
    latestReviews,
  }));

/** Query de GET /activity-catalog (busca). O back ordena por `name` ou `rating`. */
const searchSpotsQuerySchema = z.object({
  q: z.string().optional(),
  category: spotCategorySchema.optional(),
  sort: z.enum(['rating', 'name']).optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export {
  searchSpotsQuerySchema,
  spotCategorySchema,
  touristSpotDetailsSchema,
  touristSpotPageSchema,
  touristSpotSchema,
};
