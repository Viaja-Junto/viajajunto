import { getStatusLabel } from '@/utils/tripLabels';
import type { Trip } from '@/services/trips/types';
import { cn } from '@/utils/cn';

interface TripStatusPillProps {
  trip: Pick<Trip, 'status' | 'startDate'>;
  className?: string;
}

const PILL_CLASSES =
  'inline-flex h-7 items-center gap-1.5 rounded-full px-3 whitespace-nowrap type-label-sm';

/**
 * Status da viagem (DS): Planejando em `pill-live` (laranja-claro, com os dias que faltam),
 * Confirmada em `pill` com ponto verde e Concluída em `pill` neutra.
 */
function TripStatusPill({ trip, className }: TripStatusPillProps) {
  return (
    <span
      className={cn(
        PILL_CLASSES,
        trip.status === 'PLANNING' && 'bg-secondary-container text-on-secondary-container',
        trip.status === 'CONFIRMED' && 'bg-surface-raised text-on-surface',
        trip.status === 'COMPLETED' && 'bg-surface-sunken text-on-surface-muted',
        className
      )}
    >
      {trip.status === 'CONFIRMED' && (
        <span aria-hidden className="size-1.5 rounded-full bg-positive" />
      )}
      {getStatusLabel(trip)}
    </span>
  );
}

export { PILL_CLASSES };
export default TripStatusPill;
