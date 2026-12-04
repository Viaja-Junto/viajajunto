import type { z } from 'zod';
import type {
  budgetFormSchema,
  budgetPageSchema,
  budgetSchema,
  budgetSummarySchema,
} from '@/services/budgets/schemas';

type Budget = z.infer<typeof budgetSchema>;
type BudgetPage = z.infer<typeof budgetPageSchema>;
type BudgetSummary = z.infer<typeof budgetSummarySchema>;
type BudgetForm = z.input<typeof budgetFormSchema>;

export type { Budget, BudgetForm, BudgetPage, BudgetSummary };
