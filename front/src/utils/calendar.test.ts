import { describe, expect, it } from 'vitest';
import {
  addMonths,
  formatDayLabel,
  formatMonthTitle,
  formatShortDate,
  getMonthWeeks,
  parseIsoDate,
  toIsoDate,
  todayIsoDate,
  WEEKDAYS,
} from '@/utils/calendar';

describe('calendar', () => {
  it('converte AAAA-MM-DD sem mudar o dia', () => {
    expect(toIsoDate(parseIsoDate('2026-12-10'))).toBe('2026-12-10');
    expect(todayIsoDate(new Date(2026, 11, 3, 23, 30))).toBe('2026-12-03');
  });

  it('soma meses e usa o último dia quando o dia não existe', () => {
    expect(toIsoDate(addMonths(parseIsoDate('2026-01-31'), 1))).toBe('2026-02-28');
    expect(toIsoDate(addMonths(parseIsoDate('2026-12-15'), 1))).toBe('2027-01-15');
    expect(toIsoDate(addMonths(parseIsoDate('2026-03-31'), -1))).toBe('2026-02-28');
  });

  it('monta 6 semanas de domingo a sábado, com vazio fora do mês', () => {
    const weeks = getMonthWeeks(parseIsoDate('2026-12-20'));
    const days = weeks.flatMap((week) =>
      week.cells.map((cell) => cell.date && toIsoDate(cell.date))
    );

    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => week.cells.length === 7)).toBe(true);
    // 1º de dezembro de 2026 é uma terça.
    expect(days.slice(0, 3)).toEqual([null, null, '2026-12-01']);
    expect(days.filter(Boolean)).toHaveLength(31);
    expect(new Set(weeks.flatMap((week) => week.cells.map((cell) => cell.key))).size).toBe(42);
  });

  it('formata em pt-BR', () => {
    expect(formatMonthTitle(parseIsoDate('2026-12-01'))).toBe('Dezembro de 2026');
    expect(formatDayLabel(parseIsoDate('2026-12-10'))).toBe('quinta-feira, 10 de dezembro de 2026');
    expect(formatShortDate('2026-12-10')).toBe('10 dez 2026');
    expect(WEEKDAYS.map((day) => day.initial).join('')).toBe('DSTQQSS');
    expect(WEEKDAYS[0]?.name).toBe('domingo');
  });
});
