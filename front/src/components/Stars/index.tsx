import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

const STARS = [1, 2, 3, 4, 5];

interface StarsProps {
  /** Nota inteira de 1 a 5. */
  rating: number;
  size?: number;
}

/** Nota de uma avaliação em estrelas. O leitor de tela lê "4 de 5 estrelas". */
function Stars({ rating, size = 14 }: StarsProps) {
  return (
    <>
      <span className="sr-only">{`${rating} de 5 estrelas`}</span>
      <span aria-hidden className="flex">
        {STARS.map((star) => (
          <Star
            key={star}
            size={size}
            strokeWidth={1.75}
            aria-hidden
            className={cn(
              star <= rating ? 'fill-on-surface text-on-surface' : 'text-outline-strong'
            )}
          />
        ))}
      </span>
    </>
  );
}

export default Stars;
