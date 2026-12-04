import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import { STOP_CARD_CLASSES } from '@/pages/TripDetail/components/StopCard/styles';

/** Cartão da parada carregando, com as mesmas medidas do StopCard. */
function StopCardSkeleton() {
  return (
    <div className={STOP_CARD_CLASSES.root}>
      <div className={STOP_CARD_CLASSES.head}>
        <Skeleton className={STOP_CARD_CLASSES.photo} />
        <div className={STOP_CARD_CLASSES.content}>
          <SkeletonText typography="type-label-sm" className="w-40" />
          <SkeletonText typography="type-headline-md" className="w-36" />
          <SkeletonText typography="type-body-sm" className="w-44" />
        </div>
      </div>
    </div>
  );
}

export default StopCardSkeleton;
