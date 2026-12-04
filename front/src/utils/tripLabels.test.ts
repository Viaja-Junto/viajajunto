import { describe, expect, it } from 'vitest';
import { getStatusLabel } from '@/utils/tripLabels';

const today = new Date(2026, 11, 3);
function day(date: string) {
  return `${date}T00:00:00.000Z`;
}

describe('getStatusLabel', () => {
  it('conta os dias que faltam enquanto planeja', () => {
    expect(getStatusLabel({ status: 'PLANNING', startDate: day('2026-12-10') }, today)).toBe(
      'Planejando, faltam 7 dias'
    );
    expect(getStatusLabel({ status: 'PLANNING', startDate: day('2026-12-04') }, today)).toBe(
      'Planejando, falta 1 dia'
    );
    expect(getStatusLabel({ status: 'PLANNING', startDate: day('2026-12-03') }, today)).toBe(
      'Planejando, começa hoje'
    );
  });

  it('fica só "Planejando" sem data ou com a ida no passado', () => {
    expect(getStatusLabel({ status: 'PLANNING', startDate: null }, today)).toBe('Planejando');
    expect(getStatusLabel({ status: 'PLANNING', startDate: day('2026-11-01') }, today)).toBe(
      'Planejando'
    );
  });

  it('usa o rótulo fixo dos outros status', () => {
    expect(getStatusLabel({ status: 'CONFIRMED', startDate: null })).toBe('Confirmada');
    expect(getStatusLabel({ status: 'COMPLETED', startDate: null })).toBe('Concluída');
  });
});
