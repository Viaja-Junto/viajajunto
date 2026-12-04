import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTripDestination,
  deleteTripDestination,
  listTripDestinations,
  reorderTripDestinations,
  updateTripDestination,
} from '@/services/tripDestinations';
import type {
  CreateTripDestinationBody,
  UpdateTripDestinationBody,
} from '@/services/tripDestinations/types';

/** O máximo por página da API. Um roteiro de viagem não chega perto disso. */
const ITINERARY_LIMIT = 100;

const tripDestinationKeys = {
  all: ['trip-destinations'] as const,
  list: (tripId: string) => [...tripDestinationKeys.all, 'list', tripId] as const,
  /** Paradas de todas as viagens (capas da lista de viagens). */
  mine: () => [...tripDestinationKeys.all, 'mine'] as const,
};

/** Roteiro da viagem: as paradas, na ordem que a API devolve. */
function useTripDestinations(tripId: string) {
  return useQuery({
    queryKey: tripDestinationKeys.list(tripId),
    queryFn: ({ signal }) => listTripDestinations({ tripId, limit: ITINERARY_LIMIT }, signal),
    select: (page) => page.data,
  });
}

/**
 * Paradas de todas as viagens de quem está logado, numa chamada só (para as capas da lista).
 * Pega até `ITINERARY_LIMIT`: a capa só usa as primeiras paradas de cada viagem.
 */
function useMyTripDestinations() {
  return useQuery({
    queryKey: tripDestinationKeys.mine(),
    queryFn: ({ signal }) => listTripDestinations({ limit: ITINERARY_LIMIT }, signal),
    select: (page) => page.data,
  });
}

function useCreateTripDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateTripDestinationBody) => createTripDestination(body),
    // O roteiro da viagem e as capas da lista.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripDestinationKeys.all }),
  });
}

function useUpdateTripDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ stopId, body }: { stopId: string; body: UpdateTripDestinationBody }) =>
      updateTripDestination(stopId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripDestinationKeys.all }),
  });
}

/** Sobe ou desce uma parada: manda a ordem nova de todas. */
function useReorderTripDestinations(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (stopIds: string[]) => reorderTripDestinations(tripId, stopIds),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripDestinationKeys.all }),
  });
}

function useDeleteTripDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTripDestination,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripDestinationKeys.all }),
  });
}

export {
  ITINERARY_LIMIT,
  tripDestinationKeys,
  useCreateTripDestination,
  useDeleteTripDestination,
  useMyTripDestinations,
  useReorderTripDestinations,
  useTripDestinations,
  useUpdateTripDestination,
};
