import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { fade } from '@/animations/presets';
import PlacePhoto from '@/components/PlacePhoto';
import Rating from '@/components/Rating';
import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';

/** Layout do topo do lugar, compartilhado com o skeleton. */
const PLACE_HEADER_CLASSES = {
  root: 'flex flex-col gap-lg',
  photo: 'h-64 w-full rounded-xl sm:h-96',
  text: 'flex max-w-[44rem] flex-col gap-sm',
  title: 'm-0 type-headline-lg sm:type-display',
};

interface PlaceHeaderProps {
  name: string;
  photoUrl: string | null;
  /** "Natureza, Gramado, RS". */
  meta: string;
  averageRating: number | null;
  reviewCount: number;
  description: string | null;
  /** O que vem embaixo da descrição (ex.: o destino do ponto). */
  children?: ReactNode;
  /** Ação ao lado do nome (ex.: o coração dos favoritos). */
  action?: ReactNode;
}

/** Topo da página de um lugar: a foto grande, o nome, os fatos, a nota e a descrição. */
function PlaceHeader({
  name,
  photoUrl,
  meta,
  averageRating,
  reviewCount,
  description,
  children,
  action,
}: PlaceHeaderProps) {
  return (
    <m.header
      variants={fade}
      initial="hidden"
      animate="visible"
      className={PLACE_HEADER_CLASSES.root}
    >
      <PlacePhoto
        src={photoUrl}
        alt={`Foto de ${name}`}
        className={PLACE_HEADER_CLASSES.photo}
        priority
      />
      <div className={PLACE_HEADER_CLASSES.text}>
        <div className="flex items-start justify-between gap-md">
          <h1 className={PLACE_HEADER_CLASSES.title}>{name}</h1>
          {action}
        </div>
        <p className="m-0 text-on-surface-muted type-body">{meta}</p>
        <Rating value={averageRating} reviewCount={reviewCount} />
        {description && <p className="m-0 mt-xs text-on-surface type-body-lg">{description}</p>}
        {children}
      </div>
    </m.header>
  );
}

/** Topo do lugar carregando, com as mesmas medidas. */
function PlaceHeaderSkeleton() {
  return (
    <div aria-hidden className={PLACE_HEADER_CLASSES.root}>
      <Skeleton className={PLACE_HEADER_CLASSES.photo} />
      <div className={PLACE_HEADER_CLASSES.text}>
        <SkeletonText
          typography="type-headline-lg"
          responsiveTypography="sm:type-display"
          className="w-72 max-w-full"
        />
        <SkeletonText typography="type-body" className="w-48" />
        <SkeletonText typography="type-body" className="w-32" />
      </div>
    </div>
  );
}

export { PLACE_HEADER_CLASSES, PlaceHeaderSkeleton };
export default PlaceHeader;
