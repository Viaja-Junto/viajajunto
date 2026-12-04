import { useId, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as m from 'motion/react-m';
import { fade } from '@/animations/presets';
import { useCalendar } from '@/components/Calendar/hooks/useCalendar';
import { cn } from '@/utils/cn';
import { formatDayLabel, formatMonthTitle, toIsoDate, WEEKDAYS } from '@/utils/calendar';
import {
  getRangePosition,
  getRowEdges,
  type DateRange,
  type RangePosition,
} from '@/utils/dateRange';

interface CalendarProps {
  /** O que está marcado: as pontas em destaque e a faixa entre elas. Um dia só: `end` vazio. */
  range: DateRange;
  onSelect: (value: string) => void;
  /** Dia sob o ponteiro, para a prévia da faixa. */
  onHoverDay?: (value: string) => void;
  /** Dia com o foco ao abrir. Sem ele, hoje. */
  focusDate?: string;
  /** Primeiro e último dia que podem ser escolhidos (ex.: as datas da viagem). */
  min?: string;
  max?: string;
  /** Dia que não pode ser escolhido (ex.: já ocupado por outra parada). */
  isBlocked?: (isoDate: string) => boolean;
}

const NAV_BUTTON_CLASSES =
  'flex size-11 pointer-fine:size-10 cursor-pointer items-center justify-center rounded-full text-on-surface hover:bg-surface-sunken disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

const DAY_CLASSES =
  'relative flex size-11 pointer-fine:size-10 cursor-pointer items-center justify-center rounded-full text-on-surface type-body hover:ring-1 hover:ring-on-surface hover:ring-inset disabled:cursor-default disabled:opacity-40 disabled:hover:ring-0';

const ICON_PROPS = { size: 20, strokeWidth: 1.75, 'aria-hidden': true } as const;

/** Faixa do intervalo, no fundo da célula. Nas pontas, só a metade que encosta no meio. */
function bandClasses(position: RangePosition | null, date: Date) {
  const edges = getRowEdges(date);

  if (position === 'middle') {
    return cn('bg-surface-sunken', edges.first && 'rounded-l-full', edges.last && 'rounded-r-full');
  }

  if (position === 'start' && !edges.last) {
    return 'bg-linear-to-r from-transparent from-50% to-surface-sunken to-50%';
  }

  if (position === 'end' && !edges.first) {
    return 'bg-linear-to-l from-transparent from-50% to-surface-sunken to-50%';
  }

  return undefined;
}

/**
 * Calendário de um mês, com setas, Page Up/Down, Home/End e Enter. A semana começa no domingo.
 * Marca um dia ou um intervalo (ida e volta), como nos sites de reserva.
 */
function Calendar({ range, onSelect, onHoverDay, focusDate, min, max, isBlocked }: CalendarProps) {
  const titleId = useId();
  const gridRef = useRef<HTMLTableElement>(null);
  const calendar = useCalendar({ focusDate, min, max, isBlocked, gridRef });

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mês anterior"
          disabled={!calendar.canGoBack}
          onClick={calendar.previousMonth}
          className={NAV_BUTTON_CLASSES}
        >
          <ChevronLeft {...ICON_PROPS} />
        </button>
        <p id={titleId} aria-live="polite" className="m-0 type-title">
          {formatMonthTitle(calendar.month)}
        </p>
        <button
          type="button"
          aria-label="Próximo mês"
          disabled={!calendar.canGoForward}
          onClick={calendar.nextMonth}
          className={NAV_BUTTON_CLASSES}
        >
          <ChevronRight {...ICON_PROPS} />
        </button>
      </div>
      <table ref={gridRef} aria-labelledby={titleId} className="border-collapse">
        <thead>
          <tr>
            {WEEKDAYS.map(({ name, initial }) => (
              <th
                key={name}
                scope="col"
                abbr={name}
                className="h-7 p-0 text-center text-on-surface-muted type-label-sm"
              >
                {initial}
              </th>
            ))}
          </tr>
        </thead>
        {/* Trocar de mês: os dias aparecem com um fade curto, em vez de pular. */}
        <m.tbody key={calendar.weeks[0]?.key} variants={fade} initial="hidden" animate="visible">
          {calendar.weeks.map((week) => (
            <tr key={week.key}>
              {week.cells.map(({ key, date }) => {
                if (!date) {
                  return (
                    <td key={key} aria-hidden="true" className="size-11 p-0 pointer-fine:size-10" />
                  );
                }

                const iso = toIsoDate(date);
                const position = getRangePosition(iso, range);
                const isEnd = position !== null && position !== 'middle';

                return (
                  <td
                    key={key}
                    className={cn('size-11 p-0 pointer-fine:size-10', bandClasses(position, date))}
                  >
                    <button
                      type="button"
                      data-date={iso}
                      tabIndex={iso === calendar.focusedIso ? 0 : -1}
                      disabled={calendar.isDisabled(date)}
                      aria-label={formatDayLabel(date)}
                      aria-pressed={position !== null}
                      aria-current={iso === calendar.today ? 'date' : undefined}
                      onClick={() => onSelect(iso)}
                      onKeyDown={calendar.onKeyDown}
                      onMouseEnter={() => onHoverDay?.(iso)}
                      className={cn(
                        DAY_CLASSES,
                        iso === calendar.today && 'ring-1 ring-outline-strong ring-inset',
                        isEnd && 'bg-primary text-on-primary ring-0'
                      )}
                    >
                      {date.getUTCDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </m.tbody>
      </table>
    </div>
  );
}

export default Calendar;
