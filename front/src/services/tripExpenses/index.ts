import { z } from 'zod';
import { api } from '@/services/api';
import {
  expenseBalanceSchema,
  tripExpensePageSchema,
  tripExpenseSchema,
} from '@/services/tripExpenses/schemas';
import type { CreateTripExpenseBody, UpdateTripExpenseBody } from '@/services/tripExpenses/types';

/** O máximo por página da API. */
const EXPENSES_LIMIT = 100;

/** Despesas da viagem, das mais recentes para as mais antigas. */
function listTripExpenses(tripId: string, signal?: AbortSignal) {
  return api.get('/trip-expenses', {
    schema: tripExpensePageSchema,
    params: { tripId, limit: EXPENSES_LIMIT },
    signal,
  });
}

function getExpenseBalance(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}/expenses/summary`, {
    schema: expenseBalanceSchema,
    signal,
  });
}

/**
 * Corpo do back: valor em centavos e a divisão como objeto (`split`). O back não tem categoria
 * de despesa, então ela não vai.
 */
function toApiBody(body: UpdateTripExpenseBody) {
  const split =
    body.splitType === 'EXACT'
      ? {
          type: 'exact' as const,
          shares: body.shares.map(({ userId, amount }) => ({
            participant: userId,
            amount: Math.round(amount * 100),
          })),
        }
      : { type: 'equal' as const, participants: body.participantIds };

  return {
    payerId: body.payerId,
    amount: Math.round(body.amount * 100),
    description: body.description,
    spentOn: body.spentOn,
    split,
  };
}

function createTripExpense({ tripId, ...body }: CreateTripExpenseBody) {
  return api.post('/trip-expenses', {
    schema: tripExpenseSchema,
    body: { tripId, ...toApiBody(body) },
  });
}

function updateTripExpense(id: string, body: UpdateTripExpenseBody) {
  return api.patch(`/trip-expenses/${encodeURIComponent(id)}`, {
    schema: tripExpenseSchema,
    body: toApiBody(body),
  });
}

function deleteTripExpense(id: string) {
  return api.delete(`/trip-expenses/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  createTripExpense,
  deleteTripExpense,
  getExpenseBalance,
  listTripExpenses,
  updateTripExpense,
};
