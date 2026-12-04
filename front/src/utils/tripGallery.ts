import type { ItineraryStop } from '@/utils/itinerary';

/** Quantas fotos a galeria da viagem mostra. */
const GALLERY_PHOTOS = 3;

interface GalleryPhoto {
  /** Id do destino (também a `key`). */
  id: string;
  name: string;
  photoUrl: string;
}

/**
 * Fotos da galeria: os destinos do roteiro que têm foto, na ordem, sem repetir o mesmo destino
 * (uma viagem pode voltar a uma cidade).
 */
function getGalleryPhotos(itinerary: ItineraryStop[]) {
  const photos: GalleryPhoto[] = [];

  itinerary.forEach(({ destination }) => {
    const repeated = photos.some((photo) => photo.id === destination.id);

    if (destination.photoUrl && !repeated && photos.length < GALLERY_PHOTOS) {
      photos.push({ id: destination.id, name: destination.name, photoUrl: destination.photoUrl });
    }
  });

  return photos;
}

export { GALLERY_PHOTOS, getGalleryPhotos };
export type { GalleryPhoto };
