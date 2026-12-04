import { Link } from 'react-router';
import { TAB_LABELS, TABS, tabSearch, type TripTab } from '@/pages/TripDetail/hooks/useTripTab';
import { cn } from '@/utils/cn';

interface TripTabsProps {
  active: TripTab;
}

const TAB_CLASSES =
  'flex h-9.5 items-center rounded-full px-4 whitespace-nowrap text-on-surface-muted no-underline transition-colors duration-(--vj-duration-fast) type-label hover:text-on-surface sm:px-4.5';

/** Abas da viagem (DS `tabs`), fixas embaixo do topo ao rolar. Cada aba é um link (fica na URL). */
function TripTabs({ active }: TripTabsProps) {
  return (
    <nav
      aria-label="Seções da viagem"
      className="sticky top-17 z-20 -mx-margin-mobile [scrollbar-width:none] overflow-x-auto bg-surface px-margin-mobile py-md sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="m-0 inline-flex list-none gap-0.5 rounded-full bg-surface-sunken p-1">
        {TABS.map((tab) => (
          <li key={tab}>
            <Link
              to={{ search: tabSearch(tab) }}
              replace
              aria-current={tab === active ? 'page' : undefined}
              draggable={false}
              preventScrollReset
              className={cn(TAB_CLASSES, tab === active && 'bg-surface-raised text-on-surface')}
            >
              {TAB_LABELS[tab]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default TripTabs;
