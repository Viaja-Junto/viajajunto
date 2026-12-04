import { describe, expect, it } from 'vitest';
import { expenseBalanceSchema, tripExpenseSchema } from '@/services/tripExpenses/schemas';
import { buildExpenseSummary, buildTripExpense } from '@/test/fixtures';

describe('tripExpenseSchema', () => {
  it('traduz centavos para reais e a divisão igual para a parte de cada um', () => {
    const expense = tripExpenseSchema.parse(
      buildTripExpense({ amount: 9000, split: { type: 'equal', participants: ['ana', 'bia'] } })
    );

    expect(expense).toMatchObject({
      amount: 90,
      category: null,
      splitType: 'EQUAL',
      shares: [
        { userId: 'ana', amount: 45 },
        { userId: 'bia', amount: 45 },
      ],
    });
  });

  it('mostra a divisão proporcional (pesos) como valores diferentes', () => {
    const expense = tripExpenseSchema.parse(
      buildTripExpense({
        amount: 10000,
        split: {
          type: 'proportional',
          weights: [
            { participant: 'ana', weight: 3 },
            { participant: 'bia', weight: 1 },
          ],
        },
      })
    );

    expect(expense.splitType).toBe('EXACT');
    expect(expense.shares).toEqual([
      { userId: 'ana', amount: 75 },
      { userId: 'bia', amount: 25 },
    ]);
  });

  it('usa "Despesa" quando o back não manda descrição', () => {
    expect(tripExpenseSchema.parse(buildTripExpense({ description: null })).description).toBe(
      'Despesa'
    );
  });
});

describe('expenseBalanceSchema', () => {
  it('traduz o resumo em centavos para saldos e acertos, com os nomes em branco', () => {
    const balance = expenseBalanceSchema.parse(
      buildExpenseSummary({
        total: 12000,
        balances: [{ participant: 'ana', paid: 12000, owed: 6000, settled: 0, net: 6000 }],
        transfers: [{ from: 'bia', to: 'ana', amount: 6000 }],
      })
    );

    expect(balance).toEqual({
      currency: 'BRL',
      total: 120,
      balances: [{ userId: 'ana', name: '', paid: 120, owed: 60, net: 60 }],
      settlements: [{ from: 'bia', fromName: '', to: 'ana', toName: '', amount: 60 }],
    });
  });
});
