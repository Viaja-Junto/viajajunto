import PlacePhoto from '@/components/PlacePhoto';
import {
  GALLERY_GRID,
  GALLERY_ITEM,
  GALLERY_ITEM_WIDTH,
  GALLERY_ROOT,
} from '@/pages/TripDetail/components/TripGallery/styles';
import { cn } from '@/utils/cn';
import type { GalleryPhoto } from '@/utils/tripGallery';

interface TripGalleryProps {
  photos: GalleryPhoto[];
}

const CAPTION_CLASSES =
  'absolute top-3.5 left-3.5 rounded-full bg-primary/65 px-3 py-1.5 text-on-primary backdrop-blur-md type-label-sm';

/** Galeria da viagem (DS): as fotos dos destinos do roteiro, cada uma com o nome do lugar. */
function TripGallery({ photos }: TripGalleryProps) {
  const count = photos.length;

  return (
    <div className={cn(GALLERY_ROOT, GALLERY_GRID[count])}>
      {photos.map((photo) => (
        <figure key={photo.id} className={cn(GALLERY_ITEM, GALLERY_ITEM_WIDTH[count])}>
          <PlacePhoto
            src={photo.photoUrl}
            alt={`Foto de ${photo.name}`}
            className="size-full [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-vj group-hover:[&_img]:scale-[1.03] motion-reduce:[&_img]:transition-none"
          />
          <figcaption className={CAPTION_CLASSES}>{photo.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export default TripGallery;
