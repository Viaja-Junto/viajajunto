import { Link } from 'react-router';
import * as m from 'motion/react-m';
import { fade, fadeRise, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import { buttonClasses } from '@/components/Button/styles';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { ROUTES } from '@/constants/routes';
import TripCard from '@/pages/Trips/components/TripCard';
import TripCardSkeleton from '@/pages/Trips/components/TripCardSkeleton';
import { useTripCovers } from '@/pages/Trips/hooks/useTripCovers';
import { useTrips } from '@/services/trips/queries';
import type { TripStatus } from '@/services/trips/types';
import { STATUS_FILTER_LABELS } from '@/utils/tripLabels';

/** Uma coluna no celular, duas no tablet e três no desktop (como os cartões do Descobrir). */
const LIST_CLASSES =
  'm-0 grid list-none grid-cols-1 gap-x-gutter gap-y-xl p-0 sm:grid-cols-2 lg:grid-cols-3';
const SKELETON_ROWS = 3;

interface TripListProps {
  status: TripStatus | undefined;
  onCreate: () => void;
}

function TripListSkeleton() {
  return (
    <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando viagens">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li key={index}>
          <TripCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

interface TripListContentProps extends TripListProps {
  query: ReturnType<typeof useTrips>;
}

function TripListContent({ status, onCreate, query }: TripListContentProps) {
  const {
    data,
    isError,
    error,
    refetch,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = query;
  const covers = useTripCovers();

  if (isError) {
    return <ErrorState error={error} onRetry={() => refetch()} retrying={isFetching} />;
  }

  const trips = data?.trips ?? [];

  if (trips.length === 0) {
    return status ? (
      <EmptyState
        message={`Nenhuma viagem em "${STATUS_FILTER_LABELS[status]}".`}
        action={
          <Link to={ROUTES.trips} className={buttonClasses('soft')}>
            Ver todas
          </Link>
        }
      />
    ) : (
      <EmptyState
        message="Você ainda não tem viagens. Crie a primeira e chame a turma para planejar junto."
        action={<Button onClick={onCreate}>Nova viagem</Button>}
      />
    );
  }

  return (
    <div className="flex flex-col items-start gap-lg">
      <m.ul className={`${LIST_CLASSES} w-full`} variants={staggerList}>
        {trips.map((trip) => (
          <m.li key={trip.id} variants={fadeRise}>
            <TripCard
              trip={trip}
              cover={covers.covers.get(trip.id)}
              coverPending={covers.isPending}
            />
          </m.li>
        ))}
      </m.ul>
      {hasNextPage && (
        <Button variant="soft" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
          Mostrar mais
        </Button>
      )}
    </div>
  );
}

/**
 * Lista com os estados de carregando, erro e vazio. Ao abrir a tela e a cada troca de filtro (a
 * página troca o `key`), o conteúdo aparece com um fade e os cartões entram um a um.
 */
function TripList({ status, onCreate }: TripListProps) {
  // Um só observador da query: um segundo, montado depois do erro, refaria a busca na montagem.
  const query = useTrips(status);

  if (query.isPending) {
    return <TripListSkeleton />;
  }

  return (
    <m.div variants={fade} initial="hidden" animate="visible">
      <TripListContent status={status} onCreate={onCreate} query={query} />
    </m.div>
  );
}

export default TripList;
