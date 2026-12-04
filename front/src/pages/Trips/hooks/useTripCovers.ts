import { useDestinations } from '@/services/destinations/queries';
import { useMyTripDestinations } from '@/services/tripDestinations/queries';
import { buildTripCovers } from '@/utils/tripCovers';

/**
 * Capas das viagens: uma chamada traz as paradas de todas elas e cada destino vem do cache.
 * É enfeite: se falhar, os cartões aparecem sem foto, em vez de a lista virar erro.
 */
function useTripCovers() {
  const stops = useMyTripDestinations();
  const stopList = stops.data ?? [];
  const destinations = useDestinations([...new Set(stopList.map((stop) => stop.destinationId))]);

  return {
    covers: buildTripCovers(stopList, destinations.byId),
    isPending: stops.isPending || destinations.isPending,
  };
}

export { useTripCovers };
