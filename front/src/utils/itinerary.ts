import type { Destination } from '@/services/destinations/types';
import type { TripDestination } from '@/services/tripDestinations/types';
import { addDays, parseIsoDate, toIsoDate } from '@/utils/calendar';
import { straightLineKm, type Coordinates } from '@/utils/distance';

/** Parada pronta para a tela: com o destino e a distância desde a parada anterior. */
interface ItineraryStop {
  stop: TripDestination;
  destination: Destination;
  /** Número da parada no roteiro (1, 2, 3…). */
  position: number;
  /** Km em linha reta desde a parada anterior; `null` na primeira ou sem coordenadas. */
  kmFromPrevious: number | null;
  /** Sem chegada nem saída: o trecho até ela fica tracejado. */
  undated: boolean;
}

function toCoordinates({ latitude, longitude }: Destination): Coordinates | null {
  return latitude === null || longitude === null ? null : { latitude, longitude };
}

/**
 * Junta as paradas (na ordem da API) com os destinos. Parada cujo destino ainda não chegou fica
 * de fora até ele chegar.
 */
function buildItinerary(stops: TripDestination[], destinations: Map<string, Destination>) {
  const items: ItineraryStop[] = [];

  stops.forEach((stop) => {
    const destination = destinations.get(stop.destinationId);

    if (!destination) {
      return;
    }

    const previous = items.at(-1);
    const from = previous ? toCoordinates(previous.destination) : null;
    const to = toCoordinates(destination);

    items.push({
      stop,
      destination,
      position: items.length + 1,
      kmFromPrevious: from && to ? straightLineKm(from, to) : null,
      undated: stop.arrival === null && stop.departure === null,
    });
  });

  return items;
}

/** Ordem de uma parada nova: depois da última. */
function nextStopOrder(stops: TripDestination[]) {
  const orders = stops.map((stop) => stop.order ?? -1);
  return Math.max(stops.length - 1, ...orders) + 1;
}

/**
 * Parada onde a pessoa está hoje (dia local entre a chegada e a saída), se a viagem está
 * acontecendo. Parada sem as duas datas não conta.
 */
function findCurrentStop(itinerary: ItineraryStop[], today: string) {
  return itinerary.find(({ stop }) => {
    const arrival = stop.arrival?.slice(0, 10);
    const departure = stop.departure?.slice(0, 10);
    return (
      arrival !== undefined && departure !== undefined && arrival <= today && today <= departure
    );
  });
}

/**
 * Ids das paradas com a da posição `index` trocada de lugar com a vizinha (`-1` sobe, `1` desce),
 * no formato que a API pede para reordenar. Fora dos limites, devolve a ordem atual.
 */
function moveStop(stops: TripDestination[], index: number, direction: -1 | 1) {
  const ids = stops.map((stop) => stop.id);
  const target = index + direction;
  const current = ids[index];
  const neighbor = ids[target];

  if (current === undefined || neighbor === undefined) {
    return ids;
  }

  ids[target] = current;
  ids[index] = neighbor;
  return ids;
}

/** Os dias (`AAAA-MM-DD`) de chegada até a saída, inclusive. Sem as duas datas, nenhum. */
function stayDays(arrival: string | null | undefined, departure: string | null | undefined) {
  if (!arrival || !departure) {
    return [];
  }

  const days: string[] = [];
  const last = parseIsoDate(departure.slice(0, 10));

  for (let day = parseIsoDate(arrival.slice(0, 10)); day <= last; day = addDays(day, 1)) {
    days.push(toIsoDate(day));
  }

  return days;
}

/** Dias já ocupados pelas outras paradas: duas paradas não dividem o mesmo dia. */
function takenDays(stops: TripDestination[], exceptId?: string) {
  return new Set(
    stops
      .filter((stop) => stop.id !== exceptId)
      .flatMap((stop) => stayDays(stop.arrival, stop.departure))
  );
}

/** A faixa escolhida passa por algum dia ocupado? */
function overlapsTaken(
  arrival: string | null | undefined,
  departure: string | null | undefined,
  taken: Set<string>
) {
  return stayDays(arrival, departure || arrival).some((day) => taken.has(day));
}

/** Mensagem do campo quando as datas batem com outra parada. */
const STOP_OVERLAP_MESSAGE = 'Esses dias já são de outra parada. Escolha dias livres.';

export {
  buildItinerary,
  findCurrentStop,
  moveStop,
  nextStopOrder,
  overlapsTaken,
  STOP_OVERLAP_MESSAGE,
  stayDays,
  takenDays,
};
export type { ItineraryStop };
