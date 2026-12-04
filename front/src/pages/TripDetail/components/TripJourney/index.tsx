import * as m from 'motion/react-m';
import { routeDot, routeLabel, routeSegment } from '@/animations/presets';
import { todayIsoDate } from '@/utils/calendar';
import { cn } from '@/utils/cn';
import { formatDateRange } from '@/utils/date';
import { findCurrentStop, type ItineraryStop } from '@/utils/itinerary';

interface TripJourneyProps {
  itinerary: ItineraryStop[];
  /** Sobre a base da galeria (flutua, com sombra) ou solta no fundo. */
  overGallery: boolean;
}

function dotClasses(origin: boolean, undated: boolean) {
  if (origin) {
    return 'bg-secondary';
  }

  return undated
    ? 'bg-surface-raised ring-2 ring-outline-strong ring-inset'
    : 'bg-surface-raised ring-3 ring-secondary ring-inset';
}

/** Trecho até a próxima parada: tracejado cinza se ela não tem data. */
function segmentClasses(next: ItineraryStop) {
  return next.undated
    ? 'border-l-2 border-dashed border-outline-strong sm:border-t-2 sm:border-l-0'
    : 'bg-secondary';
}

interface JourneyStopProps {
  item: ItineraryStop;
  next: ItineraryStop | undefined;
  index: number;
  current: boolean;
}

function JourneyStop({ item, next, index, current }: JourneyStopProps) {
  const { destination, stop, kmFromPrevious } = item;

  return (
    <li className="relative pb-4.5 pl-6.5 last:pb-0 sm:pt-6.5 sm:pr-md sm:pb-0 sm:pl-0">
      <m.span
        aria-hidden
        custom={index}
        variants={routeDot}
        className={cn(
          'absolute top-0.75 left-0 z-10 size-3 rounded-full sm:top-1',
          dotClasses(index === 0, item.undated)
        )}
      />
      {next && (
        <m.span
          aria-hidden
          custom={index}
          variants={routeSegment}
          className={cn(
            'absolute top-3.75 -bottom-0.75 left-1.25 w-0.5 origin-top sm:top-2.25 sm:right-0 sm:bottom-auto sm:left-3 sm:h-0.5 sm:w-auto sm:origin-left',
            segmentClasses(next)
          )}
        />
      )}
      {next && next.kmFromPrevious !== null && (
        // Os km do trecho, centralizados sobre ele (do tablet para cima).
        <m.span
          custom={index + 1}
          variants={routeLabel}
          className="absolute top-0 left-[calc(50%+0.375rem)] hidden -translate-x-1/2 bg-surface-raised px-1.5 whitespace-nowrap text-on-surface-muted type-label-sm sm:block"
        >
          {next.kmFromPrevious} km
        </m.span>
      )}
      <m.div custom={index} variants={routeLabel}>
        {/* No celular, os km vêm em cima do nome. */}
        {kmFromPrevious !== null && (
          <span className="block text-secondary-strong type-label-sm sm:hidden">
            {kmFromPrevious} km em linha reta
          </span>
        )}
        <b className="block truncate type-title">{destination.name}</b>
        <span className="block truncate text-on-surface-muted type-body-sm">
          {formatDateRange(stop.arrival, stop.departure)}
        </span>
        {current && (
          <span className="mt-xs inline-flex h-5.5 items-center rounded-full bg-secondary-container px-2 text-on-secondary-container type-label-sm">
            Você está aqui
          </span>
        )}
      </m.div>
    </li>
  );
}

/**
 * Jornada (DS): a rota numa linha laranja de 2px, com a origem preenchida, as paradas vazadas e os
 * km em linha reta entre elas. Horizontal do tablet para cima; vertical no celular. Ao abrir, a
 * linha "viaja" de parada em parada. Durante a viagem, marca onde a pessoa está.
 */
function TripJourney({ itinerary, overGallery }: TripJourneyProps) {
  const current = findCurrentStop(itinerary, todayIsoDate());

  return (
    <nav
      aria-label="Rota da viagem"
      className={cn(
        'relative z-10 mt-sm rounded-lg bg-surface-raised p-md sm:px-7 sm:py-5.5',
        overGallery && 'sm:mx-lg sm:-mt-11 sm:shadow-float'
      )}
    >
      <m.ol
        initial="hidden"
        animate="visible"
        className="m-0 flex list-none flex-col p-0 sm:grid sm:auto-cols-[minmax(0,1fr)] sm:grid-flow-col"
      >
        {itinerary.map((item, index) => (
          <JourneyStop
            key={item.stop.id}
            item={item}
            next={itinerary[index + 1]}
            index={index}
            current={item === current}
          />
        ))}
      </m.ol>
    </nav>
  );
}

export default TripJourney;
