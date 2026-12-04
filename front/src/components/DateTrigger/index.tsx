import { useId, type RefObject } from 'react';
import { CalendarDays } from 'lucide-react';
import { fieldClasses, fieldMessageClasses } from '@/components/TextField/styles';
import { formatShortDate } from '@/utils/calendar';
import { cn } from '@/utils/cn';

interface DateTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  label: string;
  value: string;
  placeholder: string;
  /** O calendário está aberto escolhendo esta ponta. */
  active: boolean;
  popoverId: string;
  onClick: () => void;
  error?: string;
  hint?: string;
}

/** Uma ponta do intervalo: parece um campo, mostra "10 dez 2026" e abre o calendário. */
function DateTrigger({
  ref,
  label,
  value,
  placeholder,
  active,
  popoverId,
  onClick,
  error,
  hint,
}: DateTriggerProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-xs">
      <label id={labelId} htmlFor={id} className="text-on-surface type-label">
        {label}
      </label>
      <button
        ref={ref}
        id={id}
        type="button"
        aria-labelledby={`${labelId} ${valueId}`}
        aria-expanded={active}
        aria-controls={popoverId}
        aria-describedby={message ? messageId : undefined}
        onClick={onClick}
        className={fieldClasses(
          Boolean(error),
          cn(
            'flex cursor-pointer items-center justify-between gap-sm text-left',
            active && 'border-on-surface hover:border-on-surface'
          )
        )}
      >
        <span id={valueId} className={cn('truncate', !value && 'text-on-surface-muted')}>
          {value ? formatShortDate(value) : placeholder}
        </span>
        <CalendarDays
          size={18}
          strokeWidth={1.75}
          aria-hidden
          className="shrink-0 text-on-surface-muted"
        />
      </button>
      {message && (
        <p id={messageId} className={fieldMessageClasses(Boolean(error))}>
          {message}
        </p>
      )}
    </div>
  );
}

export default DateTrigger;
