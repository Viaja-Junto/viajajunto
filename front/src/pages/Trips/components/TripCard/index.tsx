import { Link } from 'react-router';
import SkeletonText from '@/components/SkeletonText';
import TripStatusPill from '@/components/TripStatusPill';
import { tripPath } from '@/constants/routes';
import { TRIP_CARD_CLASSES } from '@/pages/Trips/components/TripCard/styles';
import TripCoverArt from '@/pages/Trips/components/TripCoverArt';
import type { Trip } from '@/services/trips/types';
import { formatDateRange } from '@/utils/date';
import type { TripCover } from '@/utils/tripCovers';
import { ROLE_LABELS } from '@/utils/tripLabels';

interface TripCardProps {
  trip: Trip;
  /** Fotos e rota; `undefined` quando a viagem não tem paradas. */
  cover: TripCover | undefined;
  /** As paradas ainda estão chegando. */
  coverPending: boolean;
}

function routeLabel(cover: TripCover | undefined) {
  return cover ? cover.route.join(' → ') : 'Sem paradas ainda';
}

/**
 * Viagem na lista: as fotos das paradas empilhadas, com o status por cima, e embaixo o nome, as
 * datas (com o que o papel permite, para convidados) e a rota. O cartão inteiro abre a viagem.
 */
function TripCard({ trip, cover, coverPending }: TripCardProps) {
  const roleLabel = ROLE_LABELS[trip.role];
  const dates = formatDateRange(trip.startDate, trip.endDate);

  return (
    <article className={TRIP_CARD_CLASSES.root}>
      <figure className={TRIP_CARD_CLASSES.cover}>
        <TripCoverArt
          photos={cover?.photos ?? []}
          hasStops={cover !== undefined}
          pending={coverPending}
        />
        <TripStatusPill trip={trip} className={TRIP_CARD_CLASSES.pill} />
      </figure>
      <div className={TRIP_CARD_CLASSES.footer}>
        <h2 className={TRIP_CARD_CLASSES.title}>
          {/* O link cobre o cartão inteiro: tocar em qualquer parte abre a viagem. */}
          <Link
            to={tripPath(trip.id)}
            draggable={false}
            className="text-inherit no-underline after:absolute after:inset-0 hover:underline"
          >
            {trip.name}
          </Link>
        </h2>
        <p className={TRIP_CARD_CLASSES.meta}>{roleLabel ? `${dates}, ${roleLabel}` : dates}</p>
        {coverPending ? (
          <SkeletonText typography="type-body-sm" className="w-40" />
        ) : (
          <p className={TRIP_CARD_CLASSES.meta}>{routeLabel(cover)}</p>
        )}
      </div>
    </article>
  );
}

export default TripCard;
