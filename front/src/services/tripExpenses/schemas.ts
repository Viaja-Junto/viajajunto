import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import type { SpotCategory } from '@/services/touristSpots/types';
import { toCents } from '@/utils/money';

/** `EQUAL`: dividido igual entre as pessoas; `EXACT`: cada uma com um valor. */
const splitTypeSchema = z.enum(['EQUAL', 'EXACT']);

const expenseShareSchema = z.object({ userId: z.string(), amount: z.number() });

/** Centavos (como o back guarda dinheiro) para o valor que as telas mostram. */
function fromCents(cents: number) {
  return cents / 100;
}

/** Como o back divide: igual, valores exatos ou proporcional (pesos). */
const apiSplitSchema = z.object({
  type: z.enum(['equal', 'exact', 'proportional']),
  participants: z.array(z.string()).optional(),
  shares: z.array(z.object({ participant: z.string(), amount: z.number() })).optional(),
  weights: z.array(z.object({ participant: z.string(), weight: z.number() })).optional(),
});

/** A divisão do back no formato das telas: quem divide e quanto cabe a cada um. */
function toShares(split: z.infer<typeof apiSplitSchema>, amountCents: number) {
  if (split.type === 'exact') {
    return (split.shares ?? []).map(({ participant, amount }) => ({
      userId: participant,
      amount: fromCents(amount),
    }));
  }

  if (split.type === 'proportional') {
    const weights = split.weights ?? [];
    const total = weights.reduce((sum, { weight }) => sum + weight, 0) || 1;
    return weights.map(({ participant, weight }) => ({
      userId: participant,
      amount: fromCents(Math.round((amountCents * weight) / total)),
    }));
  }

  const people = split.participants ?? [];
  return people.map((userId) => ({
    userId,
    amount: fromCents(Math.round(amountCents / Math.max(people.length, 1))),
  }));
}

/**
 * GET/POST /trip-expenses, traduzido para as telas: o valor vem em centavos, a divisão é um
 * objeto (`split`) e não há categoria.
 */
const tripExpenseSchema = z
  .object({
    id: z.string(),
    tripId: z.string(),
    payerId: z.string(),
    amount: z.number(),
    currency: z.string(),
    description: z.string().nullable(),
    spentOn: z.iso.datetime().nullable(),
    split: apiSplitSchema,
    createdBy: z.string(),
    createdAt: z.iso.datetime(),
  })
  .transform(({ amount, description, split, currency: _currency, ...expense }) => ({
    ...expense,
    amount: fromCents(amount),
    description: description ?? 'Despesa',
    category: null as SpotCategory | null,
    splitType: split.type === 'equal' ? ('EQUAL' as const) : ('EXACT' as const),
    shares: toShares(split, amount),
  }));

const tripExpensePageSchema = paginatedSchema(tripExpenseSchema);

/**
 * GET /trips/:id/expenses/summary: saldo de cada um e quem paga quem (calculados pela API, em
 * centavos). O back manda só os ids: os nomes vêm das pessoas da viagem, na tela.
 */
const expenseBalanceSchema = z
  .object({
    currency: z.string(),
    total: z.number(),
    balances: z.array(
      z.object({
        participant: z.string(),
        paid: z.number(),
        owed: z.number(),
        settled: z.number().optional(),
        net: z.number(),
      })
    ),
    transfers: z.array(z.object({ from: z.string(), to: z.string(), amount: z.number() })),
  })
  .transform(({ currency, total, balances, transfers }) => ({
    currency,
    total: fromCents(total),
    balances: balances.map(({ participant, paid, owed, net }) => ({
      userId: participant,
      name: '',
      paid: fromCents(paid),
      owed: fromCents(owed),
      net: fromCents(net),
    })),
    settlements: transfers.map(({ from, to, amount }) => ({
      from,
      fromName: '',
      to,
      toName: '',
      amount: fromCents(amount),
    })),
  }));

/** Campos de uma despesa que não dependem da divisão (formato das telas). */
const expenseFieldsSchema = z.object({
  payerId: z.string(),
  amount: z.number().positive(),
  description: z.string(),
  category: spotCategorySchema.optional(),
  spentOn: z.iso.date().optional(),
});

/**
 * Como dividir, no formato das telas: `EQUAL` entre `participantIds`, ou `EXACT` com o valor de
 * cada um em `shares`. O serviço traduz para o `split` do back.
 */
const expenseSplitSchema = z.discriminatedUnion('splitType', [
  z.object({ splitType: z.literal('EQUAL'), participantIds: z.array(z.string()).min(1) }),
  z.object({ splitType: z.literal('EXACT'), shares: z.array(expenseShareSchema).min(1) }),
]);

/** POST /trip-expenses */
const createTripExpenseBodySchema = expenseFieldsSchema
  .extend({ tripId: z.string() })
  .and(expenseSplitSchema);

/**
 * PATCH /trip-expenses/:id. Sem `tripId`; o resto é igual ao POST. A API ignora `null` na categoria
 * e no dia: depois de escolhidos, só trocam por outro valor.
 */
const updateTripExpenseBodySchema = expenseFieldsSchema.and(expenseSplitSchema);

const DESCRIPTION_MAX = 200;
const AMOUNT_PATTERN = /^\d{1,10}([.,]\d{1,2})?$/;

/** Formulário "Adicionar despesa": os valores ficam em texto, como a pessoa digita. */
const addExpenseFormSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(1, 'Diga para que foi, como "Jantar" ou "Hotel".')
      .max(DESCRIPTION_MAX, `A descrição pode ter até ${DESCRIPTION_MAX} caracteres.`),
    amount: z
      .string()
      .trim()
      .min(1, 'Informe o valor.')
      .regex(AMOUNT_PATTERN, 'Use só números, como 120 ou 120,50.')
      .refine((value) => toCents(value) > 0, 'O valor precisa ser maior que zero.'),
    payerId: z.string().min(1, 'Escolha quem pagou.'),
    spentOn: z.string(),
    category: z.string(),
    splitType: splitTypeSchema,
    participantIds: z.array(z.string()),
    /** Uma linha por pessoa da viagem; vazio é quem não entra na conta. */
    shares: z.array(
      z.object({
        userId: z.string(),
        amount: z
          .string()
          .trim()
          .refine(
            (value) => value === '' || AMOUNT_PATTERN.test(value),
            'Use só números, como 40 ou 40,50.'
          ),
      })
    ),
  })
  .superRefine((form, context) => {
    if (form.splitType === 'EQUAL' && form.participantIds.length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['participantIds'],
        message: 'Escolha pelo menos uma pessoa para dividir.',
      });
    }

    if (form.splitType !== 'EXACT' || !AMOUNT_PATTERN.test(form.amount.trim())) {
      return;
    }

    const filled = form.shares.filter((share) => share.amount.trim() !== '');
    const sum = filled.reduce((total, share) => total + toCents(share.amount), 0);

    if (filled.length === 0 || sum !== toCents(form.amount)) {
      context.addIssue({
        code: 'custom',
        path: ['shares'],
        message: 'A soma por pessoa precisa dar o valor da despesa.',
      });
    }
  });

export {
  addExpenseFormSchema,
  createTripExpenseBodySchema,
  expenseBalanceSchema,
  splitTypeSchema,
  tripExpensePageSchema,
  tripExpenseSchema,
  updateTripExpenseBodySchema,
};
