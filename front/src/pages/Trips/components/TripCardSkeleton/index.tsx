import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import { PILL_CLASSES } from '@/components/TripStatusPill';
import { TRIP_CARD_CLASSES } from '@/pages/Trips/components/TripCard/styles';
import { cn } from '@/utils/cn';

/** Mesma forma do TripCard: capa 4:3 com a pílula do status, nome, datas e rota. */
function TripCardSkeleton() {
  return (
    <div aria-hidden className={TRIP_CARD_CLASSES.root}>
      <div className={TRIP_CARD_CLASSES.cover}>
        <Skeleton className="size-full rounded-lg" />
        <Skeleton
          className={cn(PILL_CLASSES, TRIP_CARD_CLASSES.pill, 'w-28 bg-surface-raised/70')}
        />
      </div>
      <div className={TRIP_CARD_CLASSES.footer}>
        <SkeletonText typography="type-title" className="w-48" />
        <SkeletonText typography="type-body-sm" className="w-32" />
        <SkeletonText typography="type-body-sm" className="w-40" />
      </div>
    </div>
  );
}

export default TripCardSkeleton;
