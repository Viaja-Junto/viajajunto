import { z } from 'zod';

/** Nota média e contagem, calculadas pela API (o front nunca recalcula). */
const ratingSummarySchema = z.object({
  averageRating: z.number().min(0).max(5).nullable(),
  reviewCount: z.number().int().nonnegative(),
});

/** Query dos rankings (`/top`): `limit` de 1 a 20, padrão 10 na API. */
const topQuerySchema = z.object({
  limit: z.number().int().min(1).max(20).optional(),
});

/** Avaliação resumida que vem nos detalhes de um lugar (as mais recentes). */
const latestReviewSchema = z.object({
  id: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  authorName: z.string(),
  createdAt: z.iso.datetime(),
});

/**
 * O back dos colegas (viaja-junto.server) não modera o catálogo: só admin cadastra, e tudo que
 * existe está publicado. Estes valores preenchem os campos de moderação que as telas esperam.
 */
const PUBLISHED = {
  status: 'APPROVED' as const,
  rejectionReason: null,
  createdBy: null,
  reviewedAt: null,
};

export { PUBLISHED, latestReviewSchema, ratingSummarySchema, topQuerySchema };
