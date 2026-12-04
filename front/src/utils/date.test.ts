import { describe, expect, it } from 'vitest';
import { daysUntil, formatDateRange, formatDateRangeInline, toDateValue } from '@/utils/date';

function day(date: string) {
  return `${date}T00:00:00.000Z`;
}

describe('formatDateRange', () => {
  it('junta o mês e o ano quando são iguais', () => {
    expect(formatDateRange(day('2026-12-10'), day('2026-12-20'))).toBe('10–20 dez 2026');
  });

  it('mostra os dois meses quando mudam', () => {
    expect(formatDateRange(day('2026-11-28'), day('2026-12-03'))).toBe('28 nov – 3 dez 2026');
  });

  it('mostra os dois anos quando mudam', () => {
    expect(formatDateRange(day('2026-12-28'), day('2027-01-03'))).toBe('28 dez 2026 – 3 jan 2027');
  });

  it('mostra um dia só quando ida e volta coincidem', () => {
    expect(formatDateRange(day('2026-12-10'), day('2026-12-10'))).toBe('10 dez 2026');
  });

  it('trata datas faltando', () => {
    expect(formatDateRange(day('2026-12-10'), null)).toBe('A partir de 10 dez 2026');
    expect(formatDateRange(null, day('2026-12-20'))).toBe('Até 20 dez 2026');
    expect(formatDateRange(null, null)).toBe('Sem data');
  });

  it('não volta um dia por causa do fuso (data da API é meia-noite UTC)', () => {
    expect(formatDateRange(day('2026-01-01'), null)).toBe('A partir de 1 jan 2026');
  });
});

describe('daysUntil', () => {
  it('conta os dias a partir da data local de hoje', () => {
    const today = new Date(2026, 11, 3, 23, 30);

    expect(daysUntil(day('2026-12-10'), today)).toBe(7);
    expect(daysUntil(day('2026-12-03'), today)).toBe(0);
    expect(daysUntil(day('2026-12-01'), today)).toBe(-2);
  });
});

describe('toDateValue', () => {
  it('tira a hora da data da API', () => {
    expect(toDateValue('2026-12-10T00:00:00.000Z')).toBe('2026-12-10');
    expect(toDateValue(null)).toBeUndefined();
  });
});

describe('formatDateRangeInline', () => {
  it('começa em minúscula para vir depois de vírgula', () => {
    expect(formatDateRangeInline(null, null)).toBe('sem data');
    expect(formatDateRangeInline('2026-12-10T00:00:00.000Z', null)).toBe('a partir de 10 dez 2026');
    expect(formatDateRangeInline('2026-12-10T00:00:00.000Z', '2026-12-20T00:00:00.000Z')).toBe(
      '10–20 dez 2026'
    );
  });
});
