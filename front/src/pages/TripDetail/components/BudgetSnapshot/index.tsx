import { Link } from 'react-router';
import SkeletonText from '@/components/SkeletonText';
import { tabSearch } from '@/pages/TripDetail/hooks/useTripTab';
import { useBudgetSummary } from '@/services/budgets/queries';
import type { BudgetSummary } from '@/services/budgets/types';
import { formatMoney } from '@/utils/money';

interface BudgetSnapshotProps {
  tripId: string;
  canEdit: boolean;
  /** Na aba Orçamento, o título fica maior. */
  headingLevel?: 'h2' | 'h3';
}

/** Largura de uma parte da barra, em %, em relação ao total (só desenho: os números vêm da API). */
function share(value: number, total: number) {
  return `${Math.min(100, Math.max(0, (value / total) * 100))}%`;
}

interface BudgetBarsProps {
  summary: BudgetSummary;
  total: number;
}

/** Barra do DS: o planejado em preto e o "já gasto" em laranja por cima, sobre o total. */
function BudgetBar({ summary, total }: BudgetBarsProps) {
  const label = `${formatMoney(summary.planned, summary.currency)} planejados e ${formatMoney(summary.spent, summary.currency)} gastos de ${formatMoney(total, summary.currency)}`;

  return (
    <>
      <p className="sr-only">{label}</p>
      <div aria-hidden className="relative h-2.5 overflow-hidden rounded-full bg-surface-sunken">
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          style={{ width: share(summary.planned, total) }}
        />
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-secondary"
          style={{ width: share(summary.spent, total) }}
        />
      </div>
    </>
  );
}

const LEGEND = [
  { key: 'spent', label: 'Já gasto', dot: 'bg-secondary' },
  { key: 'planned', label: 'Planejado', dot: 'bg-primary' },
  { key: 'remaining', label: 'Livre', dot: 'bg-surface-sunken ring-1 ring-outline ring-inset' },
] as const;

/**
 * "Orçamento do grupo" (DS): o total, a barra com o planejado e o já gasto e a legenda. Todos os
 * valores vêm calculados pela API.
 */
function BudgetSnapshot({ tripId, canEdit, headingLevel = 'h2' }: BudgetSnapshotProps) {
  const { data: summary, isPending, isError } = useBudgetSummary(tripId);
  const Heading = headingLevel;

  if (isError) {
    return null;
  }

  return (
    <section aria-labelledby="orcamento-grupo" className="flex flex-col gap-sm">
      <Heading id="orcamento-grupo" className="m-0 type-title">
        Orçamento do grupo
      </Heading>
      {isPending && <SkeletonText typography="type-number-lg" className="w-36" />}
      {summary && summary.totalValue === null && (
        <p className="m-0 text-on-surface-muted type-body-sm">
          {'Ainda sem orçamento. '}
          {canEdit && (
            <Link
              to={{ search: tabSearch('orcamento') }}
              replace
              className="text-on-surface underline"
            >
              Definir quanto o grupo quer gastar
            </Link>
          )}
        </p>
      )}
      {summary && summary.totalValue !== null && (
        <>
          <p className="m-0 type-number-lg">{formatMoney(summary.totalValue, summary.currency)}</p>
          <BudgetBar summary={summary} total={summary.totalValue} />
          <dl className="m-0 flex flex-col gap-1.5">
            {LEGEND.map(({ key, label, dot }) => (
              <div key={key} className="flex items-center gap-sm type-body-sm">
                <span aria-hidden className={`size-2.5 rounded-full ${dot}`} />
                <dt className="flex-1 text-on-surface-muted">{label}</dt>
                <dd className="m-0 type-number">
                  {formatMoney(summary[key] ?? 0, summary.currency)}
                </dd>
              </div>
            ))}
          </dl>
          {summary.overBudget && (
            <p className="m-0 text-error type-body-sm">O planejado já passou do orçamento.</p>
          )}
          {summary.unpricedActivities > 0 && (
            <p className="m-0 text-on-surface-muted type-body-sm">
              {summary.unpricedActivities === 1
                ? '1 atividade ainda não tem custo previsto.'
                : `${summary.unpricedActivities} atividades ainda não têm custo previsto.`}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default BudgetSnapshot;
