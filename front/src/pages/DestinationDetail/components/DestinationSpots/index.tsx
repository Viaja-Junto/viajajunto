import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import SpotCard from '@/components/SpotCard';
import SpotCardSkeleton from '@/components/SpotCardSkeleton';
import type { Destination } from '@/services/destinations/types';
import { useDestinationSpots } from '@/services/touristSpots/queries';

const LIST_CLASSES = 'm-0 grid list-none grid-cols-1 gap-md p-0 sm:grid-cols-2 lg:grid-cols-3';
const SKELETON_CARDS = 3;

interface DestinationSpotsProps {
  destination: Destination;
}

/** Pontos turísticos publicados do destino, por nome. */
function DestinationSpots({ destination }: DestinationSpotsProps) {
  const spots = useDestinationSpots(destination.id, true);

  function renderContent() {
    if (spots.isPending) {
      return (
        <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando atividades">
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <li key={index}>
              <SpotCardSkeleton />
            </li>
          ))}
        </ul>
      );
    }

    if (spots.isError) {
      return (
        <ErrorState
          error={spots.error}
          onRetry={() => spots.refetch()}
          retrying={spots.isFetching}
        />
      );
    }

    if (spots.data.length === 0) {
      return <EmptyState message={`Ainda não há atividades no catálogo de ${destination.name}.`} />;
    }

    return (
      <m.ul className={LIST_CLASSES} variants={staggerList} initial="hidden" animate="visible">
        {spots.data.map((spot) => (
          <m.li key={spot.id} variants={fadeRise}>
            <SpotCard spot={spot} />
          </m.li>
        ))}
      </m.ul>
    );
  }

  return (
    <section aria-labelledby="pontos" className="flex flex-col gap-md">
      <h2 id="pontos" className="m-0 type-headline-md">
        {`O que fazer em ${destination.name}`}
      </h2>
      {renderContent()}
    </section>
  );
}

export default DestinationSpots;
