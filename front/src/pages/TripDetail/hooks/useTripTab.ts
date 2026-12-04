import { useSearchParams } from 'react-router';

/** Abas da viagem, na URL (`?aba=despesas`): dá para mandar o link direto para uma delas. */
const TAB_PARAM = 'aba';

const TABS = ['roteiro', 'despesas', 'orcamento', 'pessoas'] as const;

type TripTab = (typeof TABS)[number];

const TAB_LABELS: Record<TripTab, string> = {
  roteiro: 'Roteiro',
  despesas: 'Despesas',
  orcamento: 'Orçamento',
  pessoas: 'Pessoas',
};

function isTripTab(value: string | null): value is TripTab {
  return TABS.some((tab) => tab === value);
}

/** Aba aberta. Sem `aba` (ou com uma que não existe), o roteiro. */
function useTripTab(): TripTab {
  const [searchParams] = useSearchParams();
  const value = searchParams.get(TAB_PARAM);
  return isTripTab(value) ? value : 'roteiro';
}

/** Link de uma aba (a do roteiro é a página sem `aba`). */
function tabSearch(tab: TripTab) {
  return tab === 'roteiro' ? '' : `?${TAB_PARAM}=${tab}`;
}

export { TAB_LABELS, TAB_PARAM, TABS, tabSearch, useTripTab };
export type { TripTab };
