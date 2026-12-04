import { describe, expect, it } from 'vitest';
import { destinationSchema } from '@/services/destinations/schemas';
import { tripDestinationSchema } from '@/services/tripDestinations/schemas';
import {
  buildDestination as buildApiDestination,
  buildTripDestination as buildApiTripDestination,
  fromApi,
} from '@/test/fixtures';
import { buildItinerary, moveStop, nextStopOrder } from '@/utils/itinerary';

/** Destino e parada já no formato das telas. */
function buildDestination(overrides: Parameters<typeof buildApiDestination>[0] = {}) {
  return fromApi(destinationSchema, buildApiDestination(overrides));
}

function buildTripDestination(overrides: Parameters<typeof buildApiTripDestination>[0] = {}) {
  return fromApi(tripDestinationSchema, buildApiTripDestination(overrides));
}

const PORTO_ALEGRE = buildDestination({
  id: 'poa',
  name: 'Porto Alegre',
  latitude: -30.0346,
  longitude: -51.2177,
});
const GRAMADO = buildDestination({ id: 'gramado', latitude: -29.378, longitude: -50.876 });
const NO_COORDS = buildDestination({ id: 'sem-mapa', latitude: null, longitude: null });

const DESTINATIONS = new Map([
  [PORTO_ALEGRE.id, PORTO_ALEGRE],
  [GRAMADO.id, GRAMADO],
  [NO_COORDS.id, NO_COORDS],
]);

describe('buildItinerary', () => {
  it('numera as paradas e calcula os km desde a anterior', () => {
    const itinerary = buildItinerary(
      [
        buildTripDestination({ id: 'a', destinationCatalogId: 'poa' }),
        buildTripDestination({ id: 'b', destinationCatalogId: 'gramado' }),
        buildTripDestination({
          id: 'c',
          destinationCatalogId: 'sem-mapa',
          arrival: null,
          departure: null,
        }),
      ],
      DESTINATIONS
    );

    expect(
      itinerary.map(({ position, kmFromPrevious, undated }) => ({
        position,
        kmFromPrevious,
        undated,
      }))
    ).toEqual([
      { position: 1, kmFromPrevious: null, undated: false },
      { position: 2, kmFromPrevious: 80, undated: false },
      { position: 3, kmFromPrevious: null, undated: true },
    ]);
  });

  it('deixa de fora a parada cujo destino ainda não chegou', () => {
    const itinerary = buildItinerary(
      [
        buildTripDestination({ id: 'a', destinationCatalogId: 'carregando' }),
        buildTripDestination({ id: 'b', destinationCatalogId: 'gramado' }),
      ],
      DESTINATIONS
    );

    expect(itinerary).toHaveLength(1);
    expect(itinerary[0]?.position).toBe(1);
  });
});

describe('nextStopOrder', () => {
  it('coloca a parada nova depois da última', () => {
    expect(nextStopOrder([])).toBe(0);
    expect(
      nextStopOrder([buildTripDestination({ order: 0 }), buildTripDestination({ order: 1 })])
    ).toBe(2);
    expect(nextStopOrder([buildTripDestination({ order: 5 })])).toBe(6);
    expect(
      nextStopOrder([buildTripDestination({ order: null }), buildTripDestination({ order: null })])
    ).toBe(2);
  });
});

describe('moveStop', () => {
  const stops = ['a', 'b', 'c'].map((id) => buildTripDestination({ id }));

  it('troca a parada com a vizinha de cima ou de baixo', () => {
    expect(moveStop(stops, 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveStop(stops, 1, 1)).toEqual(['a', 'c', 'b']);
  });

  it('mantém a ordem quando não há vizinha', () => {
    expect(moveStop(stops, 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moveStop(stops, 2, 1)).toEqual(['a', 'b', 'c']);
  });
});
