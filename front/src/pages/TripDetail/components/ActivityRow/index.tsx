import { Check } from 'lucide-react';
import ActivityMenu from '@/pages/TripDetail/components/ActivityMenu';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import type { TripActivity } from '@/services/tripActivities/types';
import type { TouristSpot } from '@/services/touristSpots/types';
import {
  formatActivityCost,
  formatActivityDay,
  formatActivityTime,
  formatDuration,
} from '@/utils/activities';
import { cn } from '@/utils/cn';

interface ActivityRowProps {
  activity: TripActivity;
  spot: TouristSpot;
  currency: string;
  /** Só para quem pode editar o roteiro: abre "Editar atividade". */
  onEdit?: () => void;
}

/**
 * Atividade (DS `act`): horário e dia, o ponto turístico, a duração, a tag "Em aberto" quando
 * ainda não foi confirmada e o custo por pessoa à direita ("Grátis" e "Sem preço" em cinza).
 */
function ActivityRow({ activity, spot, currency, onEdit }: ActivityRowProps) {
  const meta = [
    SPOT_CATEGORY_LABEL[spot.category],
    activity.durationMinutes === null ? null : formatDuration(activity.durationMinutes),
  ].filter(Boolean);
  const cost = formatActivityCost(activity.expectedCost, currency);

  return (
    <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3.5 rounded-sm px-sm py-2.5 transition-colors duration-(--vj-duration-fast) hover:bg-surface">
      {activity.dateTime ? (
        <time dateTime={activity.dateTime} className="flex flex-col type-number">
          {formatActivityTime(activity.dateTime)}
          <small className="text-on-surface-muted type-label-sm">
            {formatActivityDay(activity.dateTime)}
          </small>
        </time>
      ) : (
        <span className="text-on-surface-muted type-label-sm">Sem horário</span>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <h4 className="m-0 truncate type-title">{spot.name}</h4>
        <div className="flex flex-wrap items-center gap-x-sm gap-y-1 text-on-surface-muted type-body-sm">
          <span>{meta.join(', ')}</span>
          {/* No celular, o custo vem aqui, para o nome não ser espremido. */}
          <span className="sm:hidden">{cost}</span>
          {activity.status === 'PENDING' && (
            <span className="inline-flex h-5.5 items-center rounded-full bg-secondary-container px-2 text-on-secondary-container type-label-sm">
              Em aberto
            </span>
          )}
          {activity.status === 'COMPLETED' && (
            <span className="inline-flex h-5.5 items-center gap-1 rounded-full bg-surface-sunken px-2 text-on-surface-muted type-label-sm">
              <Check size={12} strokeWidth={2} aria-hidden />
              Feita
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-xs">
        <span
          className={cn(
            'hidden text-right whitespace-nowrap type-number sm:inline',
            (activity.expectedCost === null || activity.expectedCost === 0) &&
              'font-normal text-on-surface-muted'
          )}
        >
          {cost}
        </span>
        {onEdit && <ActivityMenu activity={activity} name={spot.name} onEdit={onEdit} />}
      </div>
    </div>
  );
}

export default ActivityRow;
