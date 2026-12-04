import { describe, expect, it } from 'vitest';
import { destinationSchema } from '@/services/destinations/schemas';
import { tripDestinationSchema } from '@/services/tripDestinations/schemas';
import {
  buildDestination as buildApiDestination,
  buildTripDestination as buildApiTripDestination,
  fromApi,
} from '@/test/fixtures';
import { buildTripCovers } from '@/utils/tripCovers';

/** Destino e parada já no formato das telas. */
function buildDestination(overrides: Parameters<typeof buildApiDestination>[0] = {}) {
  return fromApi(destinationSchema, buildApiDestination(overrides));
}

function buildTripDestination(overrides: Parameters<typeof buildApiTripDestination>[0] = {}) {
  return fromApi(tripDestinationSchema, buildApiTripDestination(overrides));
}

const DESTINATIONS = new Map(
  [
    buildDestination({ id: 'poa', name: 'Porto Alegre', photoUrl: 'https://fotos/poa.jpg' }),
    buildDestination({ id: 'gramado', name: 'Gramado', photoUrl: 'https://fotos/gramado.jpg' }),
    buildDestination({ id: 'canela', name: 'Canela', photoUrl: null }),
    buildDestination({ id: 'rio', name: 'Rio de Janeiro', photoUrl: 'https://fotos/rio.jpg' }),
    buildDestination({ id: 'ssa', name: 'Salvador', photoUrl: 'https://fotos/ssa.jpg' }),
  ].map((destination) => [destination.id, destination])
);

describe('buildTripCovers', () => {
  it('agrupa as paradas por viagem, na ordem, com a rota e até 3 fotos', () => {
    const covers = buildTripCovers(
      [
        buildTripDestination({ tripId: 'sul', destinationCatalogId: 'poa' }),
        buildTripDestination({ tripId: 'rio', destinationCatalogId: 'rio' }),
        buildTripDestination({ tripId: 'sul', destinationCatalogId: 'gramado' }),
        buildTripDestination({ tripId: 'sul', destinationCatalogId: 'canela' }),
        buildTripDestination({ tripId: 'sul', destinationCatalogId: 'rio' }),
        buildTripDestination({ tripId: 'sul', destinationCatalogId: 'ssa' }),
      ],
      DESTINATIONS
    );

    expect(covers.get('sul')).toEqual({
      route: ['Porto Alegre', 'Gramado', 'Canela', 'Rio de Janeiro', 'Salvador'],
      photos: ['https://fotos/poa.jpg', 'https://fotos/gramado.jpg', 'https://fotos/rio.jpg'],
    });
    expect(covers.get('rio')).toEqual({
      route: ['Rio de Janeiro'],
      photos: ['https://fotos/rio.jpg'],
    });
    expect(covers.has('vazia')).toBe(false);
  });

  it('deixa de fora a parada cujo destino não chegou', () => {
    const covers = buildTripCovers(
      [buildTripDestination({ tripId: 'sul', destinationCatalogId: 'carregando' })],
      DESTINATIONS
    );

    expect(covers.size).toBe(0);
  });
});
