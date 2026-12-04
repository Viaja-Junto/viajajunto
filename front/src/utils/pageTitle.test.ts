import { describe, expect, it } from 'vitest';
import { pageTitle } from '@/utils/pageTitle';

describe('pageTitle', () => {
  it('junta a página e o nome do app', () => {
    expect(pageTitle('Descobrir')).toBe('Descobrir · ViajaJunto');
  });

  it('sem página, usa só o nome do app', () => {
    expect(pageTitle()).toBe('ViajaJunto');
  });
});
