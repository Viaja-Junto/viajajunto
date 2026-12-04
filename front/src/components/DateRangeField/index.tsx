import { useId, useRef } from 'react';
import Button from '@/components/Button';
import Calendar from '@/components/Calendar';
import DateTrigger from '@/components/DateTrigger';
import { useDateRange } from '@/components/DateRangeField/hooks/useDateRange';
import Popover from '@/components/Popover';
import type { DateRange, RangeField } from '@/utils/dateRange';

interface DateRangeFieldProps {
  labels: Record<RangeField, string>;
  value: DateRange;
  onChange: (value: DateRange) => void;
  /** Chamado quando o calendário fecha (o RHF marca como "tocado"). */
  onBlur?: () => void;
  errors?: Partial<Record<RangeField, string>>;
  hint?: string;
  placeholder?: string;
  /** Primeiro e último dia que podem ser escolhidos (ex.: as datas da viagem). */
  min?: string;
  max?: string;
  /** Dia que não pode ser escolhido (ex.: já ocupado por outra parada). */
  isBlocked?: (isoDate: string) => boolean;
  /** Dia em que o calendário abre quando os dois campos estão vazios. Sem ele, hoje. */
  defaultFocus?: string;
}

/**
 * Ida e volta num calendário só, como nos sites de reserva: escolhe a ida, o calendário segue
 * para a volta e marca a faixa entre as duas (com prévia sob o ponteiro).
 */
function DateRangeField({
  labels,
  value,
  onChange,
  onBlur,
  errors,
  hint,
  placeholder = 'Escolher data',
  min,
  max,
  isBlocked,
  defaultFocus,
}: DateRangeFieldProps) {
  const popoverId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = { start: startRef, end: endRef };
  const range = useDateRange({ value, onChange, onBlur, anchorRef, triggerRefs });
  const fields: RangeField[] = ['start', 'end'];
  // A ponta em aberto abre no seu dia; sem ele, no dia da outra (a volta abre no mês da ida).
  const focusDate =
    (range.active === 'end' ? value.end || value.start : value.start || value.end) || defaultFocus;

  return (
    <div ref={anchorRef} className="grid gap-md sm:grid-cols-2">
      {fields.map((field) => (
        <DateTrigger
          key={field}
          ref={triggerRefs[field]}
          label={labels[field]}
          value={value[field]}
          placeholder={placeholder}
          active={range.active === field}
          popoverId={popoverId}
          onClick={() => range.toggle(field)}
          error={errors?.[field]}
          hint={hint}
        />
      ))}
      <Popover
        id={popoverId}
        open={range.active !== null}
        onClose={(reason) => range.close(reason === 'escape')}
        anchorRef={triggerRefs[range.anchorField]}
        insideRef={anchorRef}
        onBlur={range.handlePopoverBlur}
        onMouseLeave={() => range.setHovered(null)}
        className="flex flex-col p-sm"
      >
        <div className="flex min-h-9 items-center justify-between gap-sm pl-xs">
          {/* Qual ponta o próximo clique escolhe: muda sozinha da ida para a volta. */}
          <p aria-live="polite" className="m-0 text-on-surface-muted type-label-sm">
            {range.active && labels[range.active]}
          </p>
          {(value.start || value.end) && (
            <Button variant="ghost" onClick={range.clear}>
              Limpar datas
            </Button>
          )}
        </div>
        <Calendar
          range={range.displayRange}
          onSelect={range.select}
          onHoverDay={range.setHovered}
          focusDate={focusDate}
          min={min}
          max={max}
          isBlocked={isBlocked}
        />
      </Popover>
    </div>
  );
}

export default DateRangeField;
