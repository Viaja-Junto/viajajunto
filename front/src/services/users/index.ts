import { z } from 'zod';
import { api } from '@/services/api';
import { currentUserSchema } from '@/services/auth/schemas';
import { paginatedSchema } from '@/services/pagination/schemas';
import { visitedCountryListSchema } from '@/services/users/schemas';
import type { UpdateUserBody } from '@/services/users/types';

/** Uma conta (nome e e-mail), para mostrar quem está na viagem. Mesmo contrato do `/auth/me`. */
function getUser(id: string, signal?: AbortSignal) {
  return api.get(`/users/${encodeURIComponent(id)}`, { schema: currentUserSchema, signal });
}

const userPageSchema = paginatedSchema(currentUserSchema);

/** O máximo por página da API. */
const USERS_LIMIT = 100;

/**
 * Busca contas pelo nome ou e-mail (para convidar alguém para a viagem). O back dos colegas lista
 * as contas sem filtro, então a busca é feita aqui, sem diferenciar maiúsculas e acentos.
 */
async function searchUsers(q: string, limit: number, signal?: AbortSignal) {
  const page = await api.get('/users', {
    schema: userPageSchema,
    params: { limit: USERS_LIMIT },
    signal,
  });
  const term = normalize(q);
  const data = page.data
    .filter((user) => normalize(`${user.name} ${user.email}`).includes(term))
    .slice(0, limit);
  return { ...page, data };
}

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/** Muda o nome ou o e-mail da própria conta. */
function updateUser(id: string, body: UpdateUserBody) {
  return api.patch(`/users/${encodeURIComponent(id)}`, { schema: currentUserSchema, body });
}

/** Apaga a própria conta. 409 enquanto a pessoa for dona de alguma viagem. */
function deleteUser(id: string) {
  return api.delete(`/users/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

/** Países das viagens concluídas, com quantas viagens em cada um. */
function getVisitedCountries(signal?: AbortSignal) {
  return api.get('/users/me/visited-countries', { schema: visitedCountryListSchema, signal });
}

export { deleteUser, getUser, getVisitedCountries, searchUsers, updateUser };
