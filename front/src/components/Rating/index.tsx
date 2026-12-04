import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatRating, formatReviewCount } from '@/utils/format';

interface RatingProps {
  /** `averageRating` da API. Nunca calcule no front. */
  value: number | null;
  reviewCount: number;
  className?: string;
}

function Rating({ value, reviewCount, className }: RatingProps) {
  if (value === null) {
    return (
      <span className={cn('text-on-surface-muted type-body-sm', className)}>Sem avaliações</span>
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <Star size={15} strokeWidth={1.75} className="fill-primary text-primary" aria-hidden />
      <span className="type-number">{formatRating(value)}</span>
      <span className="text-on-surface-muted type-body-sm">({formatReviewCount(reviewCount)})</span>
    </span>
  );
}

export default Rating;
