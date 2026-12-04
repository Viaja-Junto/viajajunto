import { useId } from 'react';
import { Star } from 'lucide-react';
import { fieldMessageClasses } from '@/components/TextField/styles';
import { cn } from '@/utils/cn';

const STARS = [1, 2, 3, 4, 5];

const STAR_LABEL: Record<number, string> = {
  1: '1 estrela',
  2: '2 estrelas',
  3: '3 estrelas',
  4: '4 estrelas',
  5: '5 estrelas',
};

interface StarRatingFieldProps {
  legend: string;
  /** 0 enquanto nada foi escolhido. */
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  error?: string;
}

/**
 * Nota de 1 a 5 com estrelas. Por baixo é um grupo de rádios: setas trocam a nota, e o leitor de
 * tela lê "3 estrelas".
 */
function StarRatingField({ legend, value, onChange, onBlur, error }: StarRatingFieldProps) {
  const name = useId();
  const errorId = `${name}-error`;

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      className="m-0 flex min-w-0 flex-col gap-xs border-0 p-0"
    >
      <legend className="mb-xs p-0 text-on-surface type-label">{legend}</legend>
      <div className="-ml-2 flex">
        {STARS.map((star) => (
          <label
            key={star}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full has-focus-visible:ring-2 has-focus-visible:ring-primary"
          >
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              onBlur={onBlur}
              className="sr-only"
            />
            <span className="sr-only">{STAR_LABEL[star]}</span>
            <Star
              size={28}
              strokeWidth={1.75}
              aria-hidden
              className={cn(
                'transition-colors duration-(--vj-duration-fast)',
                star <= value ? 'fill-primary text-primary' : 'text-outline-strong'
              )}
            />
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className={fieldMessageClasses(true)}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default StarRatingField;
