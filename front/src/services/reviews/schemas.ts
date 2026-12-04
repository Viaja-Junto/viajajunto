import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';

/** Uma avaliação de ponto turístico (`/reviews`). Uma por pessoa em cada ponto. */
/**
 * Avaliação de uma atividade do catálogo (`/reviews`), no formato das telas: o back chama a
 * atividade de `activityId` e não guarda o dia da visita.
 */
const spotReviewSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    activityId: z.string(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().nullable(),
    createdAt: z.iso.datetime(),
  })
  .transform(({ activityId, createdAt, ...review }) => ({
    ...review,
    touristSpotId: activityId,
    visitedAt: null as string | null,
    createdAt,
    updatedAt: createdAt,
  }));

const spotReviewPageSchema = paginatedSchema(spotReviewSchema);

/** Uma avaliação de destino (`/destination-reviews`). Só de quem concluiu uma viagem até lá. */
const destinationReviewSchema = z.object({
  id: z.string(),
  userId: z.string(),
  destinationId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  createdAt: z.iso.datetime(),
});

const destinationReviewPageSchema = paginatedSchema(destinationReviewSchema);

/** Nota e comentário: o que a pessoa escreve nos dois tipos de avaliação. */
const reviewBodySchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

/** No ponto, também o dia da visita (nunca no futuro). A API não apaga o dia depois de escolhido. */
const spotReviewBodySchema = reviewBodySchema.extend({ visitedAt: z.iso.date().optional() });

/** POST /reviews */
const createSpotReviewBodySchema = spotReviewBodySchema.extend({ touristSpotId: z.string() });

/** POST /destination-reviews */
const createDestinationReviewBodySchema = reviewBodySchema.extend({ destinationId: z.string() });

const COMMENT_MAX = 2000;

/** Formulário "Avaliar": a nota começa vazia (0) e precisa ser escolhida. */
const reviewFormSchema = z.object({
  rating: z.number().int().min(1, 'Escolha de 1 a 5 estrelas.').max(5),
  comment: z
    .string()
    .trim()
    .max(COMMENT_MAX, `O comentário pode ter até ${COMMENT_MAX} caracteres.`),
  /** Só no ponto turístico; vazio é "não informado". */
  visitedAt: z.string(),
});

export {
  createDestinationReviewBodySchema,
  createSpotReviewBodySchema,
  destinationReviewPageSchema,
  destinationReviewSchema,
  reviewBodySchema,
  reviewFormSchema,
  spotReviewBodySchema,
  spotReviewPageSchema,
  spotReviewSchema,
};
