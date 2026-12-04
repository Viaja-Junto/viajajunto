import { Link } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { STATUS_PARAM } from '@/pages/Trips/hooks/useStatusFilter';
import { tripStatusSchema } from '@/services/trips/schemas';
import type { TripStatus } from '@/services/trips/types';
import { cn } from '@/utils/cn';
import { STATUS_FILTER_LABELS } from '@/utils/tripLabels';

interface TripFiltersProps {
  status: TripStatus | undefined;
}

const FILTERS = [
  { status: undefined, label: 'Todas' },
  ...tripStatusSchema.options.map((status) => ({ status, label: STATUS_FILTER_LABELS[status] })),
];

/** Abas segmentadas do DS (`tabs`). Cada aba é um link: o filtro fica na URL. */
function TripFilters({ status }: TripFiltersProps) {
  return (
    <nav
      aria-label="Filtrar viagens por status"
      className="-mx-margin-mobile [scrollbar-width:none] overflow-x-auto px-margin-mobile sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="m-0 inline-flex list-none gap-1 rounded-full bg-surface-sunken p-1">
        {FILTERS.map((filter) => {
          const active = filter.status === status;

          return (
            <li key={filter.label}>
              <Link
                to={
                  filter.status ? `${ROUTES.trips}?${STATUS_PARAM}=${filter.status}` : ROUTES.trips
                }
                replace
                aria-current={active ? 'page' : undefined}
                draggable={false}
                className={cn(
                  'flex h-9.5 items-center rounded-full px-4 whitespace-nowrap text-on-surface-muted no-underline transition-colors duration-(--vj-duration-fast) type-label hover:text-on-surface',
                  active && 'bg-surface-raised text-on-surface'
                )}
              >
                {filter.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default TripFilters;
