import { z } from 'zod';
import { api } from '@/services/api';
import { tripMemberPageSchema, tripMemberSchema } from '@/services/tripMembers/schemas';
import type { CreateTripMemberBody, UpdateTripMemberBody } from '@/services/tripMembers/types';

/** O máximo por página da API. Um grupo de viagem não chega perto disso. */
const MEMBERS_LIMIT = 100;

/** Convidados da viagem (o criador não vem: ele é o `createdBy` da viagem). */
function listTripMembers(tripId: string, signal?: AbortSignal) {
  return api.get('/trip-members', {
    schema: tripMemberPageSchema,
    params: { tripId, limit: MEMBERS_LIMIT },
    signal,
  });
}

/** Adiciona alguém direto à viagem (só o dono), como editor ou "só acompanha". */
function createTripMember(body: CreateTripMemberBody) {
  return api.post('/trip-members', { schema: tripMemberSchema, body });
}

function updateTripMember(id: string, body: UpdateTripMemberBody) {
  return api.patch(`/trip-members/${encodeURIComponent(id)}`, { schema: tripMemberSchema, body });
}

function removeTripMember(id: string) {
  return api.delete(`/trip-members/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export { createTripMember, listTripMembers, removeTripMember, updateTripMember };
