import { Fragment } from 'react';
import { Link } from 'react-router';
import * as m from 'motion/react-m';
import { fadeRise } from '@/animations/presets';
import TripStatusPill from '@/components/TripStatusPill';
import { tripPath } from '@/constants/routes';
import { useItinerary } from '@/hooks/useItinerary';
import { useTrips } from '@/services/trips/queries';
import type { Trip } from '@/services/trips/types';
import { todayIsoDate } from '@/utils/calendar';
import { formatDateRange } from '@/utils/date';
import { pickNextTrip } from '@/utils/nextTrip';

/** Quantas paradas a rota resumida mostra antes do "+N". */
const ROUTE_PREVIEW = 3;

interface NextTripRouteProps {
  trip: Trip;
}

/** A rota em miniatura: os nomes ligados por trechos da linha laranja da jornada. */
function NextTripRoute({ trip }: NextTripRouteProps) {
  const { itinerary } = useItinerary(trip.id);
  const names = itinerary.map((item) => item.destination.name);
  const shown = names.slice(0, ROUTE_PREVIEW);
  const hidden = names.length - shown.length;

  if (shown.length === 0) {
    return null;
  }

  return (
    <p className="m-0 mt-sm flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 type-body-sm">
      {shown.map((name, index) => (
        <Fragment key={name}>
          {index > 0 && <span aria-hidden className="h-0.5 w-4 rounded-full bg-secondary" />}
          <span>{name}</span>
        </Fragment>
      ))}
      {hidden > 0 && <span className="text-on-surface-muted">{`+${hidden}`}</span>}
    </p>
  );
}

/**
 * "Sua próxima viagem", sobre a base do mosaico: nome, datas com a contagem e a rota. Só para quem
 * entrou e tem uma viagem marcada; aparece com fade quando chega, sem empurrar nada.
 */
function NextTripCard() {
  const { data } = useTrips();
  const next = pickNextTrip(data?.trips ?? [], todayIsoDate());

  if (!next) {
    return null;
  }

  return (
    <m.article
      variants={fadeRise}
      initial="hidden"
      animate="visible"
      className="absolute right-sm bottom-sm left-sm z-10 rounded-lg bg-surface-raised p-md shadow-float sm:right-auto sm:bottom-md sm:left-md sm:w-80"
    >
      <p className="m-0 text-secondary-strong type-label-sm">Sua próxima viagem</p>
      <h2 className="m-0 truncate type-title">
        <Link
          to={tripPath(next.id)}
          draggable={false}
          className="text-inherit no-underline after:absolute after:inset-0 hover:underline"
        >
          {next.name}
        </Link>
      </h2>
      <p className="m-0 truncate text-on-surface-muted type-body-sm">
        {formatDateRange(next.startDate, next.endDate)}
      </p>
      <TripStatusPill trip={next} className="mt-sm" />
      <NextTripRoute trip={next} />
    </m.article>
  );
}

export default NextTripCard;
