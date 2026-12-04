import { useState } from 'react';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { fade, listItem, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import AddStopDialog from '@/pages/TripDetail/components/AddStopDialog';
import EditStopDialog from '@/pages/TripDetail/components/EditStopDialog';
import RemoveStopDialog from '@/pages/TripDetail/components/RemoveStopDialog';
import StopActivities from '@/pages/TripDetail/components/StopActivities';
import StopCard from '@/pages/TripDetail/components/StopCard';
import StopCardSkeleton from '@/pages/TripDetail/components/StopCardSkeleton';
import StopMenu from '@/pages/TripDetail/components/StopMenu';
import { useItinerary } from '@/hooks/useItinerary';
import { useReorderTripDestinations } from '@/services/tripDestinations/queries';
import type { Trip } from '@/services/trips/types';
import { moveStop, type ItineraryStop } from '@/utils/itinerary';
import { getErrorMessage } from '@/utils/errorMessage';
import { canEditTrip } from '@/utils/tripPermissions';
import { toastError } from '@/stores/useToastStore';

const LIST_CLASSES = 'm-0 flex list-none flex-col gap-3.5 p-0';
const SKELETON_STOPS = 2;

/** Paradas carregando: os cartões no lugar. */
function ItinerarySkeleton() {
  return (
    <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando roteiro">
      {Array.from({ length: SKELETON_STOPS }, (_, index) => (
        <li key={index} className="flex">
          <StopCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

interface ItineraryHeadingProps {
  onAdd?: () => void;
}

function ItineraryHeading({ onAdd }: ItineraryHeadingProps) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-md">
      <h2 id="roteiro" className="m-0 type-headline-lg">
        Roteiro
      </h2>
      {onAdd && (
        <Button variant="soft" onClick={onAdd}>
          <Plus size={18} strokeWidth={1.75} aria-hidden />
          Nova parada
        </Button>
      )}
    </div>
  );
}

interface ItineraryProps {
  trip: Trip;
}

/** Roteiro da viagem: um cartão por parada, na ordem da API (a linha da jornada fica no topo). */
function Itinerary({ trip }: ItineraryProps) {
  const query = useItinerary(trip.id);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<ItineraryStop | null>(null);
  const [editing, setEditing] = useState<ItineraryStop | null>(null);
  const reorder = useReorderTripDestinations(trip.id);
  const canEdit = canEditTrip(trip.role);
  const openAdd = canEdit ? () => setAdding(true) : undefined;

  function renderMenu(item: ItineraryStop) {
    if (!canEdit) {
      return null;
    }

    const index = query.stops.findIndex((stop) => stop.id === item.stop.id);
    function move(direction: -1 | 1) {
      return () =>
        reorder.mutate(moveStop(query.stops, index, direction), {
          onError: (error) => toastError(`Não deu para mudar a ordem. ${getErrorMessage(error)}`),
        });
    }

    return (
      <StopMenu
        name={item.destination.name}
        busy={reorder.isPending && reorder.variables.includes(item.stop.id)}
        onEdit={() => setEditing(item)}
        onMoveUp={index > 0 ? move(-1) : undefined}
        onMoveDown={index < query.stops.length - 1 ? move(1) : undefined}
        onRemove={() => setRemoving(item)}
      />
    );
  }

  function renderContent() {
    if (query.isPending) {
      return <ItinerarySkeleton />;
    }

    if (query.isError) {
      return <ErrorState error={query.error} onRetry={query.refetch} retrying={query.isFetching} />;
    }

    if (query.itinerary.length === 0) {
      return (
        <EmptyState
          message={
            canEdit
              ? 'O roteiro ainda está vazio. Adicione a primeira cidade da viagem.'
              : 'O roteiro ainda está vazio.'
          }
          action={openAdd && <Button onClick={openAdd}>Adicionar parada</Button>}
        />
      );
    }

    return (
      <m.ol className={LIST_CLASSES} variants={staggerList}>
        <AnimatePresence>
          {query.itinerary.map((item, index) => (
            <m.li
              key={item.stop.id}
              custom={index}
              variants={listItem}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout="position"
              className="flex"
            >
              <StopCard item={item} menu={renderMenu(item)}>
                <StopActivities
                  stop={item.stop}
                  destination={item.destination}
                  currency={trip.currency}
                  canEdit={canEdit}
                />
              </StopCard>
            </m.li>
          ))}
        </AnimatePresence>
      </m.ol>
    );
  }

  return (
    <section aria-labelledby="roteiro" className="flex flex-col gap-md">
      <ItineraryHeading onAdd={openAdd} />
      <m.div
        key={query.isPending ? 'loading' : 'ready'}
        variants={fade}
        initial={query.isPending ? false : 'hidden'}
        animate="visible"
      >
        {renderContent()}
      </m.div>
      {canEdit && (
        <AddStopDialog
          open={adding}
          onClose={() => setAdding(false)}
          trip={trip}
          stops={query.stops}
        />
      )}
      {canEdit && <RemoveStopDialog item={removing} onClose={() => setRemoving(null)} />}
      {canEdit && (
        <EditStopDialog
          trip={trip}
          item={editing}
          stops={query.stops}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}

/** Roteiro enquanto a própria viagem carrega (o papel, que decide os botões, ainda não chegou). */
function ItineraryLoading() {
  return (
    <section aria-labelledby="roteiro" className="flex flex-col gap-md">
      <ItineraryHeading />
      <ItinerarySkeleton />
    </section>
  );
}

export { ItineraryLoading };
export default Itinerary;
