import { ArrowRight } from 'lucide-react';
import type { ExpenseBalance } from '@/services/tripExpenses/types';
import { cn } from '@/utils/cn';
import { formatMoney } from '@/utils/money';

interface SettlementsProps {
  balance: ExpenseBalance;
}

/** "Recebe R$ 460,00", "Deve R$ 460,00" ou "Quite" (o saldo vem da API). */
function netLabel(net: number, currency: string) {
  if (net > 0) {
    return `recebe ${formatMoney(net, currency)}`;
  }

  return net < 0 ? `deve ${formatMoney(-net, currency)}` : 'quite';
}

/** Acerto de contas: quem paga quem (o menor número de transferências) e o saldo de cada um. */
function Settlements({ balance }: SettlementsProps) {
  return (
    <section aria-labelledby="acerto" className="flex flex-col gap-md">
      <h3 id="acerto" className="m-0 type-headline-md">
        Acerto de contas
      </h3>
      {balance.settlements.length === 0 ? (
        <p className="m-0 text-on-surface-muted type-body">Ninguém deve nada por enquanto.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-sm p-0">
          {balance.settlements.map((settlement) => (
            <li
              key={`${settlement.from}-${settlement.to}`}
              className="flex flex-wrap items-center gap-x-sm gap-y-1 type-body"
            >
              <span className="font-semibold">{settlement.fromName}</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden className="text-secondary" />
              <span className="sr-only">paga para</span>
              <span className="font-semibold">{settlement.toName}</span>
              <span className="ml-auto type-number">
                {formatMoney(settlement.amount, balance.currency)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <ul
        aria-label="Saldo de cada um"
        className="m-0 flex list-none flex-col divide-y divide-outline p-0"
      >
        {balance.balances.map((person) => (
          <li
            key={person.userId}
            className="flex items-center justify-between gap-md py-sm type-body-sm"
          >
            <span>{person.name}</span>
            <span
              className={cn(
                'type-number',
                person.net > 0 && 'text-positive',
                person.net < 0 && 'text-error',
                person.net === 0 && 'font-normal text-on-surface-muted'
              )}
            >
              {netLabel(person.net, balance.currency)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Settlements;
