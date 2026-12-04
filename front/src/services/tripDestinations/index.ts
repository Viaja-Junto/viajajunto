import { z } from 'zod';
import { api } from '@/services/api';
import {
  tripDestinationPageSchema,
  tripDestinationSchema,
} from '@/services/tripDestinations/schemas';
import type {
  CreateTripDestinationBody,
  ListTripDestinationsQuery,
  UpdateTripDestinationBody,
} from '@/services/tripDestinations/types';

/** Paradas de uma viagem, na ordem do roteiro (as sem ordem vêm por último). */
function listTripDestinations(query: ListTripDestinationsQuery, signal?: AbortSignal) {
  return api.get('/trip-destinations', {
    schema: tripDestinationPageSchema,
    params: query,
    signal,
  });
}

function createTripDestination({ destinationId, ...body }: CreateTripDestinationBody) {
  return api.post('/trip-destinations', {
    schema: tripDestinationSchema,
    body: { ...body, destinationCatalogId: destinationId },
  });
}

/** Muda as datas ou a anotação da parada. */
function updateTripDestination(id: string, body: UpdateTripDestinationBody) {
  return api.patch(`/trip-destinations/${encodeURIComponent(id)}`, {
    schema: tripDestinationSchema,
    body,
  });
}

/** Nova ordem do roteiro: todas as paradas da viagem, cada uma uma vez. */
function reorderTripDestinations(tripId: string, stopIds: string[]) {
  return api.put(`/trips/${encodeURIComponent(tripId)}/destinations/order`, {
    schema: z.array(tripDestinationSchema),
    body: { destinationIds: stopIds },
  });
}

/** Remove a parada e as atividades dela. */
function deleteTripDestination(id: string) {
  return api.delete(`/trip-destinations/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  createTripDestination,
  deleteTripDestination,
  listTripDestinations,
  reorderTripDestinations,
  updateTripDestination,
};
