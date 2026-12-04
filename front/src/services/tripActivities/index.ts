import { z } from 'zod';
import { api } from '@/services/api';
import { tripActivityPageSchema, tripActivitySchema } from '@/services/tripActivities/schemas';
import type {
  CreateTripActivityBody,
  UpdateTripActivityBody,
} from '@/services/tripActivities/types';

/** O máximo por página da API. Uma parada não chega perto disso. */
const ACTIVITIES_LIMIT = 100;

/** Atividades de uma parada, em ordem cronológica (as sem horário vêm por último). */
function listStopActivities(tripDestinationId: string, signal?: AbortSignal) {
  return api.get('/trip-activities', {
    schema: tripActivityPageSchema,
    params: { tripDestinationId, limit: ACTIVITIES_LIMIT },
    signal,
  });
}

function createTripActivity({ touristSpotId, ...body }: CreateTripActivityBody) {
  return api.post('/trip-activities', {
    schema: tripActivitySchema,
    body: { ...body, activityCatalogId: touristSpotId },
  });
}

function updateTripActivity(id: string, body: UpdateTripActivityBody) {
  return api.patch(`/trip-activities/${encodeURIComponent(id)}`, {
    schema: tripActivitySchema,
    body,
  });
}

function deleteTripActivity(id: string) {
  return api.delete(`/trip-activities/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export { createTripActivity, deleteTripActivity, listStopActivities, updateTripActivity };
