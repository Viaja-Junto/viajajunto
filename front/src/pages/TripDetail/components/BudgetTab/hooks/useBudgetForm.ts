import { useZodForm } from '@/hooks/useZodForm';
import { budgetFormSchema } from '@/services/budgets/schemas';
import { useSaveBudget } from '@/services/budgets/queries';
import type { Budget } from '@/services/budgets/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { parseCost } from '@/utils/money';
import { toast } from '@/stores/useToastStore';

/** Define ou muda o total do orçamento. */
function useBudgetForm(tripId: string, budget: Budget | null, onSaved: () => void) {
  const form = useZodForm(budgetFormSchema, {
    defaultValues: { totalValue: budget ? String(budget.totalValue).replace('.', ',') : '' },
  });
  const save = useSaveBudget(tripId);

  const onSubmit = form.handleSubmit(({ totalValue }) =>
    save.mutate(
      { budgetId: budget?.id ?? null, totalValue: parseCost(totalValue) ?? 0 },
      {
        onSuccess: () => {
          toast('Orçamento salvo');
          onSaved();
        },
      }
    )
  );

  return {
    form,
    onSubmit,
    submitting: save.isPending,
    errorMessage: save.isError ? getErrorMessage(save.error) : null,
  };
}

export { useBudgetForm };
