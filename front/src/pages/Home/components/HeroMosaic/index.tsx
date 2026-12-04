import type { ReactNode } from 'react';
import PlacePhoto from '@/components/PlacePhoto';
import Skeleton from '@/components/Skeleton';
import { TOP_SPOTS_LIMIT } from '@/pages/Home/constants';
import { useTopTouristSpots } from '@/services/touristSpots/queries';
import { cn } from '@/utils/cn';

/** Quantas fotos o mosaico mostra. */
const MOSAIC_PHOTOS = 3;

const GRID_CLASSES =
  'grid h-72 grid-cols-[3fr_2fr] grid-rows-2 gap-sm overflow-hidden rounded-xl sm:h-96 lg:h-[28rem]';

const CAPTION_CLASSES =
  'absolute top-3 left-3 rounded-full bg-primary/65 px-3 py-1.5 text-on-primary backdrop-blur-md type-label-sm';

interface HeroMosaicProps {
  /** O que flutua sobre a base do mosaico (ex.: a próxima viagem). */
  children?: ReactNode;
}

/**
 * Mosaico da abertura: as fotos dos pontos turísticos mais bem avaliados (paisagens, e não os
 * mesmos destinos da grade logo abaixo), uma grande e duas menores, cada uma com o nome do lugar.
 * Usa a mesma consulta da lista de pontos (vem do cache).
 */
function HeroMosaic({ children }: HeroMosaicProps) {
  const { data, isPending } = useTopTouristSpots({ limit: TOP_SPOTS_LIMIT });
  const photos = (data ?? []).filter((spot) => spot.photoUrl).slice(0, MOSAIC_PHOTOS);

  if (isPending) {
    return (
      <div aria-hidden className={GRID_CLASSES}>
        <Skeleton className="row-span-2" />
        <Skeleton />
        <Skeleton />
      </div>
    );
  }

  if (photos.length < MOSAIC_PHOTOS) {
    return null;
  }

  return (
    <div className="relative">
      <div className={GRID_CLASSES}>
        {photos.map((spot, index) => (
          <figure
            key={spot.id}
            className={cn('group relative m-0 overflow-hidden', index === 0 && 'row-span-2')}
          >
            <PlacePhoto
              src={spot.photoUrl}
              alt={`Foto de ${spot.name}`}
              priority={index === 0}
              className="size-full [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-vj group-hover:[&_img]:scale-[1.03] motion-reduce:[&_img]:transition-none"
            />
            <figcaption className={CAPTION_CLASSES}>{spot.name}</figcaption>
          </figure>
        ))}
      </div>
      {children}
    </div>
  );
}

export default HeroMosaic;
