import Skeleton from '@/components/Skeleton';
import { GALLERY_ROOT } from '@/pages/TripDetail/components/TripGallery/styles';
import TripGallery from '@/pages/TripDetail/components/TripGallery';
import TripJourney from '@/pages/TripDetail/components/TripJourney';
import { useItinerary } from '@/hooks/useItinerary';
import { cn } from '@/utils/cn';
import { getGalleryPhotos } from '@/utils/tripGallery';

interface TripHeroProps {
  tripId: string;
}

/** Galeria e jornada carregando, com a forma da grade de 3 fotos e do cartão da rota. */
function TripHeroSkeleton() {
  return (
    <div aria-hidden>
      <div className={cn(GALLERY_ROOT, 'sm:grid-cols-[2fr_1fr] sm:grid-rows-2')}>
        <Skeleton className="h-65 shrink-0 basis-[88%] rounded-lg sm:row-span-2 sm:h-auto sm:rounded-none" />
        <Skeleton className="h-65 shrink-0 basis-[88%] rounded-lg sm:h-auto sm:rounded-none" />
        <Skeleton className="hidden sm:block" />
      </div>
    </div>
  );
}

/**
 * Topo visual da viagem: a galeria com as fotos do roteiro e a jornada por cima da base dela.
 * Sem paradas, não aparece (o roteiro, logo abaixo, convida a adicionar). Erro também fica com o
 * roteiro, que mostra o "Tentar de novo".
 */
function TripHero({ tripId }: TripHeroProps) {
  const query = useItinerary(tripId);

  if (query.isPending) {
    return <TripHeroSkeleton />;
  }

  if (query.isError || query.itinerary.length === 0) {
    return null;
  }

  const photos = getGalleryPhotos(query.itinerary);

  return (
    <div>
      {photos.length > 0 && <TripGallery photos={photos} />}
      <TripJourney itinerary={query.itinerary} overGallery={photos.length > 0} />
    </div>
  );
}

export default TripHero;
