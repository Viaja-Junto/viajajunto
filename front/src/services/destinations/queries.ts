import { useQueries, useQuery } from '@tanstack/react-query';
import {
  getDestination,
  getDestinationDetails,
  getTopDestinations,
  searchDestinations,
} from '@/services/destinations';
import type { TopQuery } from '@/services/catalog/types';
import type {
  Destination,
  DestinationCategory,
  SearchDestinationsQuery,
} from '@/services/destinations/types';

/** Mínimo de letras para buscar, e quantos resultados a busca mostra. */
/** Sem letra nenhuma, a busca já lista os destinos do catálogo. */
const DESTINATION_SEARCH_MIN = 0;
const DESTINATION_SEARCH_LIMIT = 100;

const destinationKeys = {
  all: ['destinations'] as const,
  top: (query: TopQuery) => [...destinationKeys.all, 'top', query] as const,
  detail: (id: string) => [...destinationKeys.all, 'detail', id] as const,
  details: (id: string) => [...destinationKeys.all, 'details', id] as const,
  search: (term: string) => [...destinationKeys.all, 'search', term] as const,
  category: (category: DestinationCategory, limit: number) =>
    [...destinationKeys.all, 'category', { category, limit }] as const,
};

function useTopDestinations(query: TopQuery = {}) {
  return useQuery({
    queryKey: destinationKeys.top(query),
    queryFn: ({ signal }) => getTopDestinations(query, signal),
  });
}

/**
 * Vários destinos pelo id (ex.: as paradas do roteiro, que só trazem o `destinationId`). Cada um
 * fica no cache sozinho, e o retorno junta tudo num mapa por id.
 */
function useDestinations(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: destinationKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => getDestination(id, signal),
    })),
    combine: (results) => ({
      byId: new Map<string, Destination>(
        results.flatMap((result) => (result.data ? [[result.data.id, result.data] as const] : []))
      ),
      isPending: results.some((result) => result.isPending),
      isFetching: results.some((result) => result.isFetching),
      error: results.find((result) => result.error)?.error ?? null,
      refetch: () => Promise.all(results.map((result) => result.refetch())),
    }),
  });
}

/** Busca de destinos pelo nome. Só busca a partir de `DESTINATION_SEARCH_MIN` letras. */
function useDestinationSearch(term: string) {
  const q = term.trim();

  return useQuery({
    queryKey: destinationKeys.search(q),
    queryFn: ({ signal }) =>
      searchDestinations({ q: q || undefined, limit: DESTINATION_SEARCH_LIMIT }, signal),
    enabled: q.length >= DESTINATION_SEARCH_MIN,
    select: (page) => page.data,
  });
}

/** Página do destino. 404 se não existe ou não foi publicado. */
function useDestinationDetails(id: string) {
  return useQuery({
    queryKey: destinationKeys.details(id),
    queryFn: ({ signal }) => getDestinationDetails(id, signal),
  });
}

/** Busca de destinos (nome e categoria). */
function useSearchDestinations(query: SearchDestinationsQuery) {
  return useQuery({
    queryKey: [...destinationKeys.all, 'search-page', query] as const,
    queryFn: ({ signal }) => searchDestinations(query, signal),
    select: (page) => ({ destinations: page.data, total: page.meta.total }),
  });
}

/** Destinos publicados de uma categoria (em ordem alfabética, como a API devolve). */
function useDestinationsByCategory(category: DestinationCategory, limit: number) {
  return useQuery({
    queryKey: destinationKeys.category(category, limit),
    queryFn: ({ signal }) => searchDestinations({ category, limit }, signal),
    select: (page) => page.data,
  });
}

export {
  DESTINATION_SEARCH_MIN,
  destinationKeys,
  useDestinationDetails,
  useDestinations,
  useDestinationsByCategory,
  useSearchDestinations,
  useDestinationSearch,
  useTopDestinations,
};
