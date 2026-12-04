import { api } from '@/services/api';
import type { TopQuery } from '@/services/catalog/types';
import {
  destinationDetailsSchema,
  destinationListSchema,
  destinationPageSchema,
  destinationSchema,
} from '@/services/destinations/schemas';
import type { SearchDestinationsQuery } from '@/services/destinations/types';

/**
 * Os destinos mais bem avaliados. O `/top` do back só traz destinos com avaliação; enquanto
 * ninguém avaliou, mostra os do catálogo (em ordem alfabética), para a vitrine não ficar vazia.
 */
async function getTopDestinations(query: TopQuery = {}, signal?: AbortSignal) {
  const top = await api.get('/destination-catalog/top', {
    schema: destinationListSchema,
    params: { limit: query.limit },
    signal,
  });

  if (top.length > 0) {
    return top;
  }

  const page = await api.get('/destination-catalog', {
    schema: destinationPageSchema,
    params: { limit: query.limit },
    signal,
  });
  return page.data;
}

/** Um destino publicado. */
function getDestination(id: string, signal?: AbortSignal) {
  return api.get(`/destination-catalog/${encodeURIComponent(id)}`, {
    schema: destinationSchema,
    signal,
  });
}

/** Destinos publicados cujo nome contém `q`, em ordem alfabética. */
function searchDestinations(query: SearchDestinationsQuery, signal?: AbortSignal) {
  return api.get('/destination-catalog', { schema: destinationPageSchema, params: query, signal });
}

/** Página do destino: os dados e as avaliações mais recentes. Público. */
function getDestinationDetails(id: string, signal?: AbortSignal) {
  return api.get(`/destination-catalog/${encodeURIComponent(id)}/details`, {
    schema: destinationDetailsSchema,
    signal,
  });
}

export { getDestination, getDestinationDetails, getTopDestinations, searchDestinations };
