import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';

/** GET/POST/PATCH /budgets */
const budgetSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  totalValue: z.number(),
  currency: z.string(),
  createdAt: z.iso.datetime(),
});

const budgetPageSchema = paginatedSchema(budgetSchema);

/** GET /trips/:id/budget/summary. Todos os valores vêm calculados pela API. */
const budgetSummarySchema = z.object({
  currency: z.string(),
  totalValue: z.number().nullable(),
  planned: z.number(),
  remaining: z.number().nullable(),
  overBudget: z.boolean(),
  spent: z.number(),
  remainingAfterSpent: z.number().nullable(),
  activityCount: z.number().int(),
  unpricedActivities: z.number().int(),
  // O back separa o planejado por tipo de atividade (`type`) e não divide o gasto por tipo.
  byCategory: z.array(
    z
      .object({
        type: spotCategorySchema,
        planned: z.number(),
        count: z.number().int(),
      })
      .transform(({ type, ...item }) => ({ ...item, category: type, spent: 0 }))
  ),
});

/** Valor digitado do orçamento: "3000", "3.000" não, "3000,50" sim. */
const BUDGET_PATTERN = /^\d{1,10}([.,]\d{1,2})?$/;

/** Formulário do orçamento (o total do grupo, na moeda da viagem). */
const budgetFormSchema = z.object({
  totalValue: z
    .string()
    .trim()
    .min(1, 'Informe quanto o grupo quer gastar.')
    .regex(BUDGET_PATTERN, 'Use só números, como 3000 ou 3000,50.'),
});

export { budgetFormSchema, budgetPageSchema, budgetSchema, budgetSummarySchema };
