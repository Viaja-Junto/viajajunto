import { useZodForm } from '@/hooks/useZodForm';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import { addExpenseFormSchema } from '@/services/tripExpenses/schemas';
import { useCreateTripExpense, useUpdateTripExpense } from '@/services/tripExpenses/queries';
import type { TripExpense, UpdateTripExpenseBody } from '@/services/tripExpenses/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { toCents } from '@/utils/money';
import { toast } from '@/stores/useToastStore';

interface UseExpenseFormOptions {
  tripId: string;
  /** Quem está na viagem: numa despesa nova, todos começam marcados e quem está logado pagou. */
  peopleIds: string[];
  myId: string | undefined;
  /** Despesa em edição. Sem ela, o formulário cria uma nova. */
  expense: TripExpense | null;
  onSaved: () => void;
}

/** "120.5" vira "120,50"; sem valor, vazio. */
function toAmountText(value: number | undefined) {
  return value === undefined ? '' : value.toFixed(2).replace('.', ',');
}

function defaultValues({ peopleIds, myId, expense }: UseExpenseFormOptions) {
  const exactShares = expense?.splitType === 'EXACT' ? expense.shares : [];
  const shares = peopleIds.map((userId) => ({
    userId,
    amount: toAmountText(exactShares.find((share) => share.userId === userId)?.amount),
  }));

  if (expense) {
    return {
      description: expense.description,
      amount: toAmountText(expense.amount),
      payerId: expense.payerId,
      spentOn: expense.spentOn?.slice(0, 10) ?? '',
      category: expense.category ?? '',
      splitType: expense.splitType,
      participantIds: expense.shares.map((share) => share.userId),
      shares,
    };
  }

  return {
    description: '',
    amount: '',
    payerId: myId && peopleIds.includes(myId) ? myId : '',
    spentOn: '',
    category: '',
    splitType: 'EQUAL' as const,
    participantIds: peopleIds,
    shares,
  };
}

/** "Adicionar despesa" ou "Editar despesa": dividida igual ou com o valor de cada pessoa. */
function useExpenseForm(options: UseExpenseFormOptions) {
  const { tripId, expense, onSaved } = options;
  const form = useZodForm(addExpenseFormSchema, { defaultValues: defaultValues(options) });
  const create = useCreateTripExpense();
  const update = useUpdateTripExpense();
  const mutation = expense ? update : create;

  const onSubmit = form.handleSubmit((values) => {
    const category = spotCategorySchema.safeParse(values.category);
    const fields = {
      payerId: values.payerId,
      amount: toCents(values.amount) / 100,
      description: values.description,
      category: category.success ? category.data : undefined,
      spentOn: values.spentOn || undefined,
    };
    const body: UpdateTripExpenseBody =
      values.splitType === 'EXACT'
        ? {
            ...fields,
            splitType: 'EXACT',
            shares: values.shares
              .filter((share) => share.amount !== '')
              .map((share) => ({ userId: share.userId, amount: toCents(share.amount) / 100 })),
          }
        : { ...fields, splitType: 'EQUAL', participantIds: values.participantIds };

    if (expense) {
      update.mutate(
        { expenseId: expense.id, body },
        {
          onSuccess: () => {
            toast('Despesa salva');
            onSaved();
          },
        }
      );
      return;
    }

    create.mutate(
      { ...body, tripId },
      {
        onSuccess: () => {
          toast('Despesa adicionada');
          onSaved();
        },
      }
    );
  });

  return {
    form,
    onSubmit,
    submitting: mutation.isPending,
    errorMessage: mutation.isError ? getErrorMessage(mutation.error) : null,
  };
}

export { useExpenseForm };
