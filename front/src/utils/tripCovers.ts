import type { Destination } from '@/services/destinations/types';
import type { TripDestination } from '@/services/tripDestinations/types';

/** Quantas fotos a capa empilha. */
const COVER_PHOTOS = 3;

/** Capa da viagem na lista: as fotos das primeiras paradas e a rota pelos nomes. */
interface TripCover {
  /** Fotos das paradas, na ordem do roteiro (até `COVER_PHOTOS`). Parada sem foto fica de fora. */
  photos: string[];
  /** Nomes das paradas, na ordem do roteiro. */
  route: string[];
}

/**
 * Junta as paradas de todas as viagens (já na ordem do roteiro, como a API devolve) com os
 * destinos, numa capa por viagem. Parada cujo destino não chegou fica de fora.
 */
function buildTripCovers(stops: TripDestination[], destinations: Map<string, Destination>) {
  const covers = new Map<string, TripCover>();

  stops.forEach((stop) => {
    const destination = destinations.get(stop.destinationId);

    if (!destination) {
      return;
    }

    const cover = covers.get(stop.tripId) ?? { photos: [], route: [] };
    cover.route.push(destination.name);

    if (destination.photoUrl && cover.photos.length < COVER_PHOTOS) {
      cover.photos.push(destination.photoUrl);
    }

    covers.set(stop.tripId, cover);
  });

  return covers;
}

export { buildTripCovers, COVER_PHOTOS };
export type { TripCover };
