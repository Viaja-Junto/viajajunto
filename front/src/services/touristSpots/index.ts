import { api } from '@/services/api';
import type { TopQuery } from '@/services/catalog/types';
import type { SearchSpotsQuery } from '@/services/touristSpots/types';
import {
  touristSpotDetailsSchema,
  touristSpotPageSchema,
  touristSpotSchema,
} from '@/services/touristSpots/schemas';

/** O máximo por página da API. */
const SPOTS_LIMIT = 100;

/** Catálogo de atividades do back (o front chama de "pontos turísticos"). */
const CATALOG = '/activity-catalog';

/** As mais bem avaliadas: o back não tem `/top`, então ordena o catálogo pela nota. */
async function getTopTouristSpots(query: TopQuery = {}, signal?: AbortSignal) {
  const page = await api.get(CATALOG, {
    schema: touristSpotPageSchema,
    params: { sort: 'rating', limit: query.limit },
    signal,
  });
  return page.data;
}

/** Uma atividade do catálogo. */
function getTouristSpot(id: string, signal?: AbortSignal) {
  return api.get(`${CATALOG}/${encodeURIComponent(id)}`, { schema: touristSpotSchema, signal });
}

/** Atividades de um destino, por nome (para escolher a atividade de uma parada). */
function listDestinationSpots(destinationId: string, signal?: AbortSignal) {
  return api.get(CATALOG, {
    schema: touristSpotPageSchema,
    params: { destinationId, sort: 'name', limit: SPOTS_LIMIT },
    signal,
  });
}

/** Página da atividade: os dados e as avaliações mais recentes. Público. */
function getTouristSpotDetails(id: string, signal?: AbortSignal) {
  return api.get(`${CATALOG}/${encodeURIComponent(id)}/details`, {
    schema: touristSpotDetailsSchema,
    signal,
  });
}

/** Busca no catálogo de atividades (nome, tipo e ordem). O filtro de tipo se chama `type`. */
function searchTouristSpots({ category, ...query }: SearchSpotsQuery, signal?: AbortSignal) {
  return api.get(CATALOG, {
    schema: touristSpotPageSchema,
    params: { ...query, type: category },
    signal,
  });
}

export {
  searchTouristSpots,
  getTopTouristSpots,
  getTouristSpot,
  getTouristSpotDetails,
  listDestinationSpots,
};
