import { useState } from 'react';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { listItem, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import SkeletonText from '@/components/SkeletonText';
import ActivityRow from '@/pages/TripDetail/components/ActivityRow';
import ActivityDialog, { type EditingActivity } from '@/pages/TripDetail/components/ActivityDialog';
import type { Destination } from '@/services/destinations/types';
import { useTouristSpots } from '@/services/touristSpots/queries';
import { useStopActivities } from '@/services/tripActivities/queries';
import type { TripDestination } from '@/services/tripDestinations/types';
import StateNote from '@/components/StateNote';

interface StopActivitiesProps {
  stop: TripDestination;
  destination: Destination;
  currency: string;
  canEdit: boolean;
}

const SKELETON_ROWS = 1;

function ActivitiesSkeleton() {
  return (
    <ul
      aria-busy="true"
      aria-label="Carregando atividades"
      className="m-0 flex list-none flex-col gap-0.5 p-0"
    >
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li key={index} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3.5 px-sm py-2.5">
          <SkeletonText typography="type-number" className="w-10" />
          <div className="flex flex-col gap-1">
            <SkeletonText typography="type-title" className="w-40" />
            <SkeletonText typography="type-body-sm" className="w-24" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Atividades da parada, em ordem cronológica (como a API devolve). As atividades só trazem o
 * `touristSpotId`, então cada ponto é buscado (fica no cache).
 */
function StopActivities({ stop, destination, currency, canEdit }: StopActivitiesProps) {
  const activities = useStopActivities(stop.id);
  const list = activities.data ?? [];
  const spots = useTouristSpots([...new Set(list.map((activity) => activity.touristSpotId))]);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<EditingActivity | null>(null);

  function renderList() {
    if (activities.isPending || spots.isPending) {
      return <ActivitiesSkeleton />;
    }

    if (activities.isError || spots.error) {
      return (
        <StateNote className="px-sm type-body-sm">
          Não foi possível carregar as atividades.{' '}
          <button
            type="button"
            onClick={() => activities.refetch()}
            className="cursor-pointer text-on-surface underline"
          >
            Tentar de novo
          </button>
        </StateNote>
      );
    }

    if (list.length === 0) {
      return <StateNote className="px-sm type-body-sm">Nada planejado aqui ainda.</StateNote>;
    }

    return (
      <m.ul
        variants={staggerList}
        initial="hidden"
        animate="visible"
        aria-label={`Atividades em ${destination.name}`}
        className="m-0 flex list-none flex-col gap-0.5 p-0"
      >
        <AnimatePresence>
          {list.map((activity, index) => {
            const spot = spots.byId.get(activity.touristSpotId);

            return (
              spot && (
                <m.li
                  key={activity.id}
                  custom={index}
                  variants={listItem}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="overflow-hidden"
                >
                  <ActivityRow
                    activity={activity}
                    spot={spot}
                    currency={currency}
                    onEdit={canEdit ? () => setEditing({ activity, spot }) : undefined}
                  />
                </m.li>
              )
            );
          })}
        </AnimatePresence>
      </m.ul>
    );
  }

  return (
    <div className="flex flex-col gap-xs">
      {renderList()}
      {canEdit && (
        <Button variant="ghost" className="self-start" onClick={() => setAdding(true)}>
          <Plus size={18} strokeWidth={1.75} aria-hidden />
          Adicionar atividade
        </Button>
      )}
      {canEdit && (
        <ActivityDialog
          open={adding || editing !== null}
          onClose={() => {
            setAdding(false);
            setEditing(null);
          }}
          stop={stop}
          destination={destination}
          currency={currency}
          editing={editing}
        />
      )}
    </div>
  );
}

export default StopActivities;
