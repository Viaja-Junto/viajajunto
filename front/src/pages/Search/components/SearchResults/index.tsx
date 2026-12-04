import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import DestinationCard from '@/components/DestinationCard';
import DestinationCardSkeleton from '@/components/DestinationCardSkeleton';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import SpotCard from '@/components/SpotCard';
import SpotCardSkeleton from '@/components/SpotCardSkeleton';
import { useSearchDestinations } from '@/services/destinations/queries';
import type { DestinationCategory } from '@/services/destinations/types';
import { useSearchTouristSpots } from '@/services/touristSpots/queries';
import type { SpotCategory } from '@/services/touristSpots/types';

/** Quantos resultados a busca mostra. */
const SEARCH_LIMIT = 30;
const SKELETON_COUNT = 3;
const DESTINATION_GRID =
  'm-0 grid list-none grid-cols-1 gap-x-gutter gap-y-xl p-0 sm:grid-cols-2 lg:grid-cols-3';
const SPOT_GRID = 'm-0 grid list-none grid-cols-1 gap-md p-0 sm:grid-cols-2 lg:grid-cols-3';

interface ResultsProps<Item> {
  data: { items: Item[]; total: number } | undefined;
  isPending: boolean;
  error: unknown;
  isFetching: boolean;
  refetch: () => unknown;
  query: string;
  grid: string;
  skeleton: ReactNode;
  getKey: (item: Item) => string;
  render: (item: Item) => ReactNode;
}

function Results<Item>({
  data,
  isPending,
  error,
  isFetching,
  refetch,
  query,
  grid,
  skeleton,
  getKey,
  render,
}: ResultsProps<Item>) {
  if (isPending) {
    return (
      <ul className={grid} aria-busy="true" aria-label="Buscando">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li key={index}>{skeleton}</li>
        ))}
      </ul>
    );
  }

  if (error || !data) {
    return <ErrorState error={error} onRetry={() => refetch()} retrying={isFetching} />;
  }

  if (data.items.length === 0) {
    return (
      <EmptyState
        message={
          query
            ? `Nada encontrado com "${query}". Tente outro nome ou tire o filtro.`
            : 'Nada encontrado com esse filtro.'
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-md">
      <p aria-live="polite" className="m-0 text-on-surface-muted type-body-sm">
        {data.total === 1 ? '1 resultado' : `${data.total} resultados`}
        {data.total > data.items.length && `, mostrando os ${data.items.length} primeiros`}
      </p>
      <m.ul className={grid} variants={staggerList} initial="hidden" animate="visible">
        {data.items.map((item) => (
          <m.li key={getKey(item)} variants={fadeRise}>
            {render(item)}
          </m.li>
        ))}
      </m.ul>
    </div>
  );
}

interface DestinationResultsProps {
  query: string;
  category: DestinationCategory | undefined;
}

function DestinationResults({ query, category }: DestinationResultsProps) {
  const result = useSearchDestinations({ q: query || undefined, category, limit: SEARCH_LIMIT });

  return (
    <Results
      data={result.data && { items: result.data.destinations, total: result.data.total }}
      isPending={result.isPending}
      error={result.error}
      isFetching={result.isFetching}
      refetch={result.refetch}
      query={query}
      grid={DESTINATION_GRID}
      skeleton={<DestinationCardSkeleton />}
      getKey={(destination) => destination.id}
      render={(destination) => <DestinationCard destination={destination} />}
    />
  );
}

interface SpotResultsProps {
  query: string;
  category: SpotCategory | undefined;
}

function SpotResults({ query, category }: SpotResultsProps) {
  const result = useSearchTouristSpots({
    q: query || undefined,
    category,
    sort: query ? 'name' : 'rating',
    limit: SEARCH_LIMIT,
  });

  return (
    <Results
      data={result.data && { items: result.data.spots, total: result.data.total }}
      isPending={result.isPending}
      error={result.error}
      isFetching={result.isFetching}
      refetch={result.refetch}
      query={query}
      grid={SPOT_GRID}
      skeleton={<SpotCardSkeleton />}
      getKey={(spot) => spot.id}
      render={(spot) => <SpotCard spot={spot} />}
    />
  );
}

export { DestinationResults, SpotResults };
