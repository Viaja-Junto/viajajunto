import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import DestinationCard from '@/components/DestinationCard';
import DestinationCardSkeleton from '@/components/DestinationCardSkeleton';
import type { Destination } from '@/services/destinations/types';

/** No celular vira um carrossel com rolagem lateral; a partir do tablet, grade. */
const LIST_CLASSES =
  '-mx-margin-mobile flex snap-x snap-mandatory gap-md overflow-x-auto scroll-px-margin-mobile px-margin-mobile pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-gutter sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3';
const ITEM_CLASSES = 'w-[78%] shrink-0 snap-start sm:w-auto';

interface DestinationGridProps {
  data: Destination[] | undefined;
  isPending: boolean;
  error: unknown;
  isFetching: boolean;
  onRetry: () => void;
  /** Quantos cartões o skeleton mostra. */
  skeletonCount: number;
  emptyMessage: string;
}

/** Grade de destinos com os estados de carregando, erro e vazio. Os cartões entram um a um. */
function DestinationGrid({
  data,
  isPending,
  error,
  isFetching,
  onRetry,
  skeletonCount,
  emptyMessage,
}: DestinationGridProps) {
  if (isPending) {
    return (
      <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando destinos">
        {Array.from({ length: skeletonCount }, (_, index) => (
          <li key={index} className={ITEM_CLASSES}>
            <DestinationCardSkeleton />
          </li>
        ))}
      </ul>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={onRetry} retrying={isFetching} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <m.ul className={LIST_CLASSES} variants={staggerList} initial="hidden" animate="visible">
      {data.map((destination) => (
        <m.li key={destination.id} className={ITEM_CLASSES} variants={fadeRise}>
          <DestinationCard destination={destination} />
        </m.li>
      ))}
    </m.ul>
  );
}

export default DestinationGrid;
