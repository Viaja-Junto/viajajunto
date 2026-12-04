import { useDestinations } from '@/services/destinations/queries';
import { useTripDestinations } from '@/services/tripDestinations/queries';
import { buildItinerary } from '@/utils/itinerary';

/**
 * Roteiro pronto para a tela. As paradas só trazem o `destinationId`, então busca cada destino
 * (nome, foto e coordenadas para os km) e junta tudo.
 */
function useItinerary(tripId: string) {
  const stops = useTripDestinations(tripId);
  const stopList = stops.data ?? [];
  const destinations = useDestinations([...new Set(stopList.map((stop) => stop.destinationId))]);
  const error = stops.error ?? destinations.error;

  return {
    stops: stopList,
    itinerary: buildItinerary(stopList, destinations.byId),
    isPending: stops.isPending || destinations.isPending,
    isError: error !== null,
    error,
    isFetching: stops.isFetching || destinations.isFetching,
    refetch: () => {
      void stops.refetch();
      void destinations.refetch();
    },
  };
}

export { useItinerary };
