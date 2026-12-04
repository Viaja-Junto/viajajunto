import { addDays, isSameMonth } from '@/utils/calendar';

/** Intervalo de datas (`AAAA-MM-DD`). `''` é "sem data". */
interface DateRange {
  start: string;
  end: string;
}

/** Qual ponta do intervalo o calendário está escolhendo. */
type RangeField = 'start' | 'end';

type RangePosition = 'start' | 'end' | 'middle' | 'single';

/** Onde o dia cai no intervalo: numa das pontas, no meio (faixa) ou fora dele (`null`). */
function getRangePosition(day: string, { start, end }: DateRange): RangePosition | null {
  if (!start || !end || start === end) {
    return day === (start || end) ? 'single' : null;
  }

  if (day === start) {
    return 'start';
  }

  if (day === end) {
    return 'end';
  }

  return day > start && day < end ? 'middle' : null;
}

interface RangeSelection {
  range: DateRange;
  /** Próxima ponta a escolher, ou `null` quando o intervalo ficou pronto (o calendário fecha). */
  next: RangeField | null;
}

/**
 * Escolha de um dia, como nos sites de reserva:
 * - na ida: vira a ida. Se passar da volta, a volta é apagada e o calendário segue para ela.
 * - na volta: vira a volta. Se for antes da ida, vira a nova ida e a volta continua em aberto.
 */
function selectRangeDay(range: DateRange, field: RangeField, day: string): RangeSelection {
  if (field === 'start') {
    const keepsEnd = range.end !== '' && day <= range.end;
    return { range: { start: day, end: keepsEnd ? range.end : '' }, next: keepsEnd ? null : 'end' };
  }

  if (range.start && day < range.start) {
    return { range: { start: day, end: '' }, next: 'end' };
  }

  return { range: { start: range.start, end: day }, next: null };
}

/** Enquanto escolhe a volta, a faixa vai até o dia sob o ponteiro. */
function previewRange(range: DateRange, field: RangeField, hovered: string | null): DateRange {
  if (field !== 'end' || !hovered || !range.start || hovered < range.start) {
    return range;
  }

  return { start: range.start, end: hovered };
}

/** O dia abre ou fecha uma linha da faixa (domingo, sábado, 1º ou último dia do mês). */
function getRowEdges(date: Date) {
  return {
    first: date.getUTCDay() === 0 || date.getUTCDate() === 1,
    last: date.getUTCDay() === 6 || !isSameMonth(addDays(date, 1), date),
  };
}

export { getRangePosition, getRowEdges, previewRange, selectRangeDay };
export type { DateRange, RangeField, RangePosition };
