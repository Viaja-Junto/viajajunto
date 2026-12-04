import { describe, expect, it } from 'vitest';
import { formatMoney, parseCost, toCents } from '@/utils/money';

describe('money', () => {
  it('formata em pt-BR na moeda da viagem', () => {
    expect(formatMoney(45.9, 'BRL')).toBe('R$ 45,90'.replace(' ', ' '));
    expect(formatMoney(12, 'USD')).toBe('US$ 12,00'.replace(' ', ' '));
  });

  it('lê o custo digitado com vírgula ou ponto', () => {
    expect(parseCost('45,90')).toBe(45.9);
    expect(parseCost('45.9')).toBe(45.9);
    expect(parseCost(' 0 ')).toBe(0);
    expect(parseCost('')).toBeUndefined();
  });
});

describe('toCents', () => {
  it('converte o valor digitado em centavos, sem erro de arredondamento', () => {
    expect(toCents('0,1')).toBe(10);
    expect(toCents('120.35')).toBe(12035);
    expect(toCents(' 70 ')).toBe(7000);
    expect(toCents('')).toBe(0);
  });
});
