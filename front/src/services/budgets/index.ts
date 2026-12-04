import { z } from 'zod';
import { api } from '@/services/api';
import { budgetPageSchema, budgetSchema, budgetSummarySchema } from '@/services/budgets/schemas';

/** O máximo por página da API. */
const BUDGETS_LIMIT = 100;

/** Resumo do orçamento: total, planejado, gasto e o que sobra, por categoria. */
function getBudgetSummary(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}/budget/summary`, {
    schema: budgetSummarySchema,
    signal,
  });
}

/** Orçamentos das viagens que a pessoa vê (a API não filtra por viagem). */
function listBudgets(signal?: AbortSignal) {
  return api.get('/budgets', {
    schema: budgetPageSchema,
    params: { limit: BUDGETS_LIMIT },
    signal,
  });
}

function createBudget(tripId: string, totalValue: number) {
  return api.post('/budgets', { schema: budgetSchema, body: { tripId, totalValue } });
}

function updateBudget(id: string, totalValue: number) {
  return api.patch(`/budgets/${encodeURIComponent(id)}`, {
    schema: budgetSchema,
    body: { totalValue },
  });
}

function deleteBudget(id: string) {
  return api.delete(`/budgets/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export { createBudget, deleteBudget, getBudgetSummary, listBudgets, updateBudget };
