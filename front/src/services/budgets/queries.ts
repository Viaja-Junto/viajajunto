import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBudget,
  deleteBudget,
  getBudgetSummary,
  listBudgets,
  updateBudget,
} from '@/services/budgets';

const budgetKeys = {
  all: ['budgets'] as const,
  list: () => [...budgetKeys.all, 'list'] as const,
  summary: (tripId: string) => [...budgetKeys.all, 'summary', tripId] as const,
};

function useBudgetSummary(tripId: string) {
  return useQuery({
    queryKey: budgetKeys.summary(tripId),
    queryFn: ({ signal }) => getBudgetSummary(tripId, signal),
  });
}

/** O orçamento da viagem (para editar o valor), ou `null` se ainda não tem. */
function useTripBudget(tripId: string) {
  return useQuery({
    queryKey: budgetKeys.list(),
    queryFn: ({ signal }) => listBudgets(signal),
    select: (page) => page.data.find((budget) => budget.tripId === tripId) ?? null,
  });
}

interface SaveBudgetVariables {
  /** Orçamento existente (edita) ou `null` (cria). */
  budgetId: string | null;
  totalValue: number;
}

/** Cria ou muda o total do orçamento, e atualiza o resumo. */
function useSaveBudget(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ budgetId, totalValue }: SaveBudgetVariables) =>
      budgetId ? updateBudget(budgetId, totalValue) : createBudget(tripId, totalValue),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
  });
}

/** Apaga o orçamento da viagem; o resumo volta a "sem orçamento". */
function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBudget,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
  });
}

export { budgetKeys, useBudgetSummary, useDeleteBudget, useSaveBudget, useTripBudget };
