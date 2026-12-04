import { z } from 'zod';
import { latestReviewSchema, PUBLISHED, ratingSummarySchema } from '@/services/catalog/schemas';
import { paginatedSchema } from '@/services/pagination/schemas';

const destinationCategorySchema = z.enum(['CITY', 'BEACH', 'NATURE', 'CULTURAL']);

/** Campos de um destino do catálogo do back (`/destination-catalog`). */
const destinationFieldsSchema = z.object({
  ...ratingSummarySchema.shape,
  id: z.string(),
  name: z.string(),
  country: z.string().nullable(),
  countryCode: z.string().nullable(),
  category: destinationCategorySchema.nullable(),
  description: z.string().nullable().optional(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  photoUrl: z.url().nullable(),
});

/** Destino traduzido para o formato das telas: o catálogo do back não é moderado. */
function toDestination({
  country,
  description,
  ...destination
}: z.infer<typeof destinationFieldsSchema>) {
  return {
    ...PUBLISHED,
    ...destination,
    country: country ?? '',
    description: description ?? null,
  };
}

/** GET /destination-catalog, /destination-catalog/top, /destination-catalog/:id */
const destinationSchema = destinationFieldsSchema.transform(toDestination);

const destinationListSchema = z.array(destinationSchema);

/** GET /destinations/:id/details: o destino com as avaliações mais recentes. */
const destinationDetailsSchema = destinationFieldsSchema
  .extend({ latestReviews: z.array(latestReviewSchema) })
  .transform(({ latestReviews, ...destination }) => ({
    ...toDestination(destination),
    latestReviews,
  }));

const destinationPageSchema = paginatedSchema(destinationSchema);

/** Query de GET /destinations (só os publicados, em ordem alfabética). */
const searchDestinationsQuerySchema = z.object({
  q: z.string().optional(),
  category: destinationCategorySchema.optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export {
  destinationCategorySchema,
  destinationDetailsSchema,
  destinationListSchema,
  destinationPageSchema,
  destinationSchema,
  searchDestinationsQuerySchema,
};
