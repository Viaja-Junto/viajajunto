import { z } from 'zod';
import { api } from '@/services/api';
import {
  destinationReviewPageSchema,
  destinationReviewSchema,
  spotReviewPageSchema,
  spotReviewSchema,
} from '@/services/reviews/schemas';
import type {
  CreateDestinationReviewBody,
  CreateSpotReviewBody,
  ReviewBody,
  SpotReviewBody,
} from '@/services/reviews/types';

/** O máximo por página da API. */
const REVIEWS_LIMIT = 100;

/**
 * A avaliação de uma pessoa numa atividade (no máximo uma). O back só filtra por atividade, então
 * a avaliação da pessoa é procurada na lista.
 */
async function getUserSpotReview(touristSpotId: string, userId: string, signal?: AbortSignal) {
  const page = await api.get('/reviews', {
    schema: spotReviewPageSchema,
    params: { activityId: touristSpotId, limit: REVIEWS_LIMIT },
    signal,
  });
  return { ...page, data: page.data.filter((review) => review.userId === userId) };
}

/** O back não guarda o dia da visita: ele não vai no corpo. */
function createSpotReview({ touristSpotId, visitedAt: _visitedAt, ...body }: CreateSpotReviewBody) {
  return api.post('/reviews', {
    schema: spotReviewSchema,
    body: { ...body, activityId: touristSpotId },
  });
}

function updateSpotReview(id: string, { visitedAt: _visitedAt, ...body }: SpotReviewBody) {
  return api.patch(`/reviews/${encodeURIComponent(id)}`, { schema: spotReviewSchema, body });
}

function deleteSpotReview(id: string) {
  return api.delete(`/reviews/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

/** Avaliações de um destino. A API não filtra por pessoa: quem chama procura a sua. */
function listDestinationReviews(destinationId: string, signal?: AbortSignal) {
  return api.get('/destination-reviews', {
    schema: destinationReviewPageSchema,
    params: { destinationId, limit: REVIEWS_LIMIT },
    signal,
  });
}

function createDestinationReview(body: CreateDestinationReviewBody) {
  return api.post('/destination-reviews', { schema: destinationReviewSchema, body });
}

function updateDestinationReview(id: string, body: ReviewBody) {
  return api.patch(`/destination-reviews/${encodeURIComponent(id)}`, {
    schema: destinationReviewSchema,
    body,
  });
}

function deleteDestinationReview(id: string) {
  return api.delete(`/destination-reviews/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  createDestinationReview,
  createSpotReview,
  deleteDestinationReview,
  deleteSpotReview,
  getUserSpotReview,
  listDestinationReviews,
  updateDestinationReview,
  updateSpotReview,
};
