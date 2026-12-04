import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import { DESTINATION_CARD_CLASSES } from '@/components/DestinationCard/styles';
import { cn } from '@/utils/cn';

/** Mesma forma do DestinationCard: foto 4:3 com a pílula da categoria, nome, país e nota. */
function DestinationCardSkeleton() {
  return (
    <div aria-hidden className={DESTINATION_CARD_CLASSES.root}>
      <div className={DESTINATION_CARD_CLASSES.photo}>
        <Skeleton className="size-full" />
        {/* Texto invisível só para a pílula ter a largura e a altura de uma categoria real. */}
        <span
          className={cn(
            DESTINATION_CARD_CLASSES.caption,
            'bg-surface-raised/70 text-transparent select-none'
          )}
        >
          Natureza
        </span>
      </div>
      <div className={DESTINATION_CARD_CLASSES.footer}>
        <div className="min-w-0 flex-1">
          <SkeletonText typography="type-title" className="w-32" />
          <SkeletonText typography="type-body-sm" className="w-16" />
        </div>
        <SkeletonText typography="type-number" className="w-32" />
      </div>
    </div>
  );
}

export default DestinationCardSkeleton;
