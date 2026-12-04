import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import { SPOT_CARD_CLASSES } from '@/components/SpotCard/styles';

/** Mesma forma do SpotCard: miniatura de 88px, nome, categoria com cidade e nota. */
function SpotCardSkeleton() {
  return (
    <div aria-hidden className={SPOT_CARD_CLASSES.root}>
      <Skeleton className={SPOT_CARD_CLASSES.photo} />
      <div className={SPOT_CARD_CLASSES.content}>
        <SkeletonText typography="type-title" className="w-2/3" />
        <SkeletonText typography="type-body-sm" className="w-1/2" />
        <SkeletonText typography="type-number" className="w-32" />
      </div>
    </div>
  );
}

export default SpotCardSkeleton;
