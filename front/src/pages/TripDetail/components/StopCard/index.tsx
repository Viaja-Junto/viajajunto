import type { ReactNode } from 'react';
import PlacePhoto from '@/components/PlacePhoto';
import { STOP_CARD_CLASSES } from '@/pages/TripDetail/components/StopCard/styles';
import { formatDateRangeInline } from '@/utils/date';
import { formatStraightLine } from '@/utils/distance';
import type { ItineraryStop } from '@/utils/itinerary';

interface StopCardProps {
  item: ItineraryStop;
  /** Menu de ações, só para quem pode editar o roteiro. */
  menu?: ReactNode;
  /** O que vem embaixo da parada (as atividades). */
  children?: ReactNode;
}

function stopLabel({ position, kmFromPrevious }: ItineraryStop) {
  return kmFromPrevious === null
    ? `Parada ${position}`
    : `Parada ${position}, ${formatStraightLine(kmFromPrevious)}`;
}

/** Parada do roteiro (DS `card`): miniatura, "Parada N, X km em linha reta", nome, país e datas. */
function StopCard({ item, menu, children }: StopCardProps) {
  const { stop, destination } = item;

  return (
    <article className={STOP_CARD_CLASSES.root}>
      <div className={STOP_CARD_CLASSES.head}>
        <PlacePhoto src={destination.photoUrl} alt="" className={STOP_CARD_CLASSES.photo} />
        <div className={STOP_CARD_CLASSES.content}>
          <p className={STOP_CARD_CLASSES.label}>{stopLabel(item)}</p>
          <h3 className={STOP_CARD_CLASSES.name}>{destination.name}</h3>
          <p className={STOP_CARD_CLASSES.meta}>
            {`${destination.country}, ${formatDateRangeInline(stop.arrival, stop.departure)}`}
          </p>
          {stop.description && (
            <p className={`${STOP_CARD_CLASSES.meta} mt-xs`}>{stop.description}</p>
          )}
        </div>
        {menu}
      </div>
      {children}
    </article>
  );
}

export default StopCard;
