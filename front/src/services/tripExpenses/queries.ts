import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetKeys } from '@/services/budgets/queries';
import {
  createTripExpense,
  deleteTripExpense,
  getExpenseBalance,
  listTripExpenses,
  updateTripExpense,
} from '@/services/tripExpenses';
import type { CreateTripExpenseBody, UpdateTripExpenseBody } from '@/services/tripExpenses/types';

const tripExpenseKeys = {
  all: ['trip-expenses'] as const,
  list: (tripId: string) => [...tripExpenseKeys.all, 'list', tripId] as const,
  balance: (tripId: string) => [...tripExpenseKeys.all, 'balance', tripId] as const,
};

function useTripExpenses(tripId: string) {
  return useQuery({
    queryKey: tripExpenseKeys.list(tripId),
    queryFn: ({ signal }) => listTripExpenses(tripId, signal),
    select: (page) => page.data,
  });
}

function useExpenseBalance(tripId: string) {
  return useQuery({
    queryKey: tripExpenseKeys.balance(tripId),
    queryFn: ({ signal }) => getExpenseBalance(tripId, signal),
  });
}

/** Despesa nova ou removida muda a lista, os saldos e o "já gasto" do orçamento. */
function useInvalidateExpenses() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: tripExpenseKeys.all }),
      queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
    ]);
}

function useCreateTripExpense() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: (body: CreateTripExpenseBody) => createTripExpense(body),
    onSuccess: invalidate,
  });
}

function useUpdateTripExpense() {
  const invalidate = useInvalidateExpenses();
  return useMutation({
    mutationFn: ({ expenseId, body }: { expenseId: string; body: UpdateTripExpenseBody }) =>
      updateTripExpense(expenseId, body),
    onSuccess: invalidate,
  });
}

function useDeleteTripExpense() {
  const invalidate = useInvalidateExpenses();
  return useMutation({ mutationFn: deleteTripExpense, onSuccess: invalidate });
}

export {
  tripExpenseKeys,
  useCreateTripExpense,
  useDeleteTripExpense,
  useExpenseBalance,
  useTripExpenses,
  useUpdateTripExpense,
};
