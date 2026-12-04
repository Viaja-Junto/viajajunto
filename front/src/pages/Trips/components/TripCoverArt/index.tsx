import PlacePhoto from '@/components/PlacePhoto';
import Skeleton from '@/components/Skeleton';
import { cn } from '@/utils/cn';

interface TripCoverArtProps {
  photos: string[];
  /** A viagem tem paradas (sem foto, mostra o ícone de local; sem paradas, a jornada vazia). */
  hasStops: boolean;
  pending: boolean;
}

/**
 * Posição de cada foto, da frente para trás: as de trás aparecem à direita, um pouco menores,
 * como fotos empilhadas.
 */
const LAYERS: Record<number, string[]> = {
  1: ['inset-0'],
  2: ['inset-y-0 left-0 right-10', 'inset-y-4 right-0 left-10'],
  3: ['inset-y-0 left-0 right-14', 'inset-y-3 right-7 left-7', 'inset-y-6 right-0 left-14'],
};

const PHOTO_CLASSES = 'absolute rounded-lg ring-3 ring-surface';

/** No hover do cartão, a foto da frente aproxima de leve, como nos cartões do Descobrir. */
const FRONT_PHOTO_CLASSES =
  '[&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-vj group-hover:[&_img]:scale-[1.03] motion-reduce:[&_img]:transition-none';

/** Jornada ainda sem paradas: a linha do DS desenhada, chamando para montar o roteiro. */
function EmptyJourney() {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-sm rounded-lg bg-surface-sunken">
      <div aria-hidden className="flex items-center">
        <span className="size-3 rounded-full bg-secondary" />
        <span className="h-0.5 w-10 bg-secondary" />
        <span className="size-3 rounded-full ring-3 ring-secondary ring-inset" />
        <span className="w-10 border-t-2 border-dashed border-outline-strong" />
        <span className="size-3 rounded-full ring-2 ring-outline-strong ring-inset" />
      </div>
      <p className="m-0 text-on-surface-muted type-label-sm">Roteiro em aberto</p>
    </div>
  );
}

/** Capa da viagem: as fotos das primeiras paradas, uma atrás da outra. */
function TripCoverArt({ photos, hasStops, pending }: TripCoverArtProps) {
  if (pending) {
    return <Skeleton className="size-full rounded-lg" />;
  }

  if (!hasStops) {
    return <EmptyJourney />;
  }

  if (photos.length === 0) {
    return <PlacePhoto src={null} alt="" className="size-full rounded-lg" />;
  }

  const layers = LAYERS[photos.length] ?? LAYERS[1] ?? [];

  // Desenha de trás para a frente: a primeira parada fica por cima.
  return (
    <>
      {photos
        .map((photo, index) => ({ photo, layer: layers[index] ?? '', front: index === 0 }))
        .reverse()
        .map(({ photo, layer, front }) => (
          <PlacePhoto
            key={photo}
            src={photo}
            alt=""
            className={cn(PHOTO_CLASSES, layer, front && FRONT_PHOTO_CLASSES)}
          />
        ))}
    </>
  );
}

export default TripCoverArt;
