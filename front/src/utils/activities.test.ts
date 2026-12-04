import { describe, expect, it } from 'vitest';
import {
  durationOptions,
  formatActivityCost,
  formatActivityDay,
  formatActivityTime,
  formatDuration,
  stayDayOptions,
  timeOptions,
  toActivityDateTime,
} from '@/utils/activities';

describe('activities', () => {
  it('formata a duração', () => {
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(90)).toBe('1h30');
    expect(durationOptions()[0]).toEqual({ value: '30', label: '30 min' });
  });

  it('formata o custo: grátis, sem preço ou o valor', () => {
    expect(formatActivityCost(0, 'BRL')).toBe('Grátis');
    expect(formatActivityCost(null, 'BRL')).toBe('Sem preço');
    expect(formatActivityCost(80, 'BRL')).toMatch(/R\$\s80,00/);
  });

  it('lista os dias da estadia, da chegada até a saída', () => {
    expect(stayDayOptions('2026-12-10T00:00:00.000Z', '2026-12-12T00:00:00.000Z')).toEqual([
      { value: '2026-12-10', label: 'qui, 10 de dez' },
      { value: '2026-12-11', label: 'sex, 11 de dez' },
      { value: '2026-12-12', label: 'sáb, 12 de dez' },
    ]);
    expect(stayDayOptions(null, '2026-12-12T00:00:00.000Z')).toEqual([]);
  });

  it('oferece horários de meia em meia hora, das 6h às 23h30', () => {
    const times = timeOptions();
    expect(times[0]).toEqual({ value: '06:00', label: '06:00' });
    expect(times.at(-1)).toEqual({ value: '23:30', label: '23:30' });
    expect(times).toHaveLength(36);
  });

  it('monta e mostra o horário no fuso de quem usa', () => {
    const iso = toActivityDateTime('2026-12-11', '18:00');
    expect(iso).toBe(new Date(2026, 11, 11, 18, 0).toISOString());
    expect(formatActivityTime(iso ?? '')).toBe('18:00');
    expect(formatActivityDay(iso ?? '')).toBe('sex, 11');
    expect(toActivityDateTime('', '18:00')).toBeUndefined();
  });
});
