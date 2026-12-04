import { api } from '@/services/api';
import { inviteCodeSchema, tripPageSchema, tripSchema } from '@/services/trips/schemas';
import { z } from 'zod';
import type {
  CreateTripBody,
  EditTripBody,
  JoinTripBody,
  ListTripsQuery,
} from '@/services/trips/types';

/** Viagens de quem está logado (criadas e em que foi convidado), cada uma com o `role`. */
function listTrips(query: ListTripsQuery = {}, signal?: AbortSignal) {
  return api.get('/trips', { schema: tripPageSchema, params: query, signal });
}

function getTrip(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}`, { schema: tripSchema, signal });
}

function createTrip(body: CreateTripBody) {
  return api.post('/trips', { schema: tripSchema, body });
}

/** Muda nome, descrição, datas, status ou moeda (só o dono). */
function updateTrip(tripId: string, body: EditTripBody) {
  return api.patch(`/trips/${encodeURIComponent(tripId)}`, { schema: tripSchema, body });
}

/** Apaga a viagem com membros, roteiro, atividades, orçamento e despesas (só o dono). */
function deleteTrip(tripId: string) {
  return api.delete(`/trips/${encodeURIComponent(tripId)}`, { schema: z.undefined() });
}

/** Código de convite da viagem (só o dono). */
function getInviteCode(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}/invite-code`, {
    schema: inviteCodeSchema,
    signal,
  });
}

/** Troca o código: o anterior para de funcionar (quem já entrou continua). */
function regenerateInviteCode(tripId: string) {
  return api.post(`/trips/${encodeURIComponent(tripId)}/invite-code/regenerate`, {
    schema: inviteCodeSchema,
  });
}

/** Entra na viagem pelo código, como "só acompanha". Devolve a viagem. */
function joinTrip(body: JoinTripBody) {
  return api.post('/trips/join', { schema: tripSchema, body });
}

export {
  createTrip,
  deleteTrip,
  getInviteCode,
  getTrip,
  joinTrip,
  listTrips,
  regenerateInviteCode,
  updateTrip,
};
