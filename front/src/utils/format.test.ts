import { describe, expect, it } from 'vitest';
import { formatRating, formatReviewCount, joinMeta } from '@/utils/format';

describe('formatRating', () => {
  it('mostra uma casa decimal com vírgula', () => {
    expect(formatRating(4.75)).toBe('4,8');
    expect(formatRating(5)).toBe('5,0');
  });
});

describe('formatReviewCount', () => {
  it('usa o singular para uma avaliação', () => {
    expect(formatReviewCount(1)).toBe('1 avaliação');
  });

  it('usa o plural e separa milhar em pt-BR', () => {
    expect(formatReviewCount(0)).toBe('0 avaliações');
    expect(formatReviewCount(1250)).toBe('1.250 avaliações');
  });
});

describe('joinMeta', () => {
  it('junta com vírgula e ignora partes vazias', () => {
    expect(joinMeta('Parque', 'Gramado', null, undefined, '')).toBe('Parque, Gramado');
  });
});
