import type { z } from 'zod';
import type {
  addExpenseFormSchema,
  createTripExpenseBodySchema,
  expenseBalanceSchema,
  splitTypeSchema,
  tripExpensePageSchema,
  tripExpenseSchema,
  updateTripExpenseBodySchema,
} from '@/services/tripExpenses/schemas';

type TripExpense = z.infer<typeof tripExpenseSchema>;
type TripExpensePage = z.infer<typeof tripExpensePageSchema>;
type ExpenseBalance = z.infer<typeof expenseBalanceSchema>;
type CreateTripExpenseBody = z.infer<typeof createTripExpenseBodySchema>;
type UpdateTripExpenseBody = z.infer<typeof updateTripExpenseBodySchema>;
type AddExpenseForm = z.input<typeof addExpenseFormSchema>;
type SplitType = z.infer<typeof splitTypeSchema>;

export type {
  AddExpenseForm,
  CreateTripExpenseBody,
  ExpenseBalance,
  SplitType,
  TripExpense,
  TripExpensePage,
  UpdateTripExpenseBody,
};
