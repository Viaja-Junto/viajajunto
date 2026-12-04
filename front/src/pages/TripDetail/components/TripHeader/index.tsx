import { CalendarDays, Users } from 'lucide-react';
import TripStatusPill, { PILL_CLASSES } from '@/components/TripStatusPill';
import EditTripButton from '@/pages/TripDetail/components/EditTripDialog';
import { TRIP_HEADER_CLASSES } from '@/pages/TripDetail/components/TripHeader/styles';
import { useTripMembers } from '@/services/tripMembers/queries';
import type { Trip } from '@/services/trips/types';
import { cn } from '@/utils/cn';
import { formatDateRange } from '@/utils/date';
import { ROLE_PILL_LABELS } from '@/utils/tripLabels';

interface TripHeaderProps {
  trip: Trip;
}

const FACT_PILL_CLASSES = cn(PILL_CLASSES, 'bg-surface-raised text-on-surface');

/** Nome da viagem e os fatos em pílulas separadas: datas, status e o que o papel permite. */
function TripHeader({ trip }: TripHeaderProps) {
  const roleLabel = ROLE_PILL_LABELS[trip.role];
  // O dono não vem na lista de membros: +1.
  const members = useTripMembers(trip.id);
  const people = members.data ? members.data.length + 1 : null;

  return (
    <header className={TRIP_HEADER_CLASSES.root}>
      <div className="flex flex-col gap-md sm:flex-row sm:items-start sm:justify-between">
        <h1 className={TRIP_HEADER_CLASSES.title}>{trip.name}</h1>
        <div className="flex flex-wrap items-start gap-sm">
          {trip.role === 'OWNER' && <EditTripButton trip={trip} />}
        </div>
      </div>
      <div className={TRIP_HEADER_CLASSES.pills}>
        <span className={FACT_PILL_CLASSES}>
          <CalendarDays size={16} strokeWidth={1.75} aria-hidden />
          {formatDateRange(trip.startDate, trip.endDate)}
        </span>
        {people !== null && (
          <span className={FACT_PILL_CLASSES}>
            <Users size={16} strokeWidth={1.75} aria-hidden />
            {people === 1 ? '1 pessoa' : `${people} pessoas`}
          </span>
        )}
        <TripStatusPill trip={trip} />
        {roleLabel && <span className={FACT_PILL_CLASSES}>{roleLabel}</span>}
      </div>
      {trip.description && (
        <p className="m-0 max-w-[40rem] text-on-surface-muted type-body">{trip.description}</p>
      )}
    </header>
  );
}

export default TripHeader;
