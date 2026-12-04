import { describe, expect, it } from 'vitest';
import { addActivityFormSchema } from '@/services/tripActivities/schemas';

const VALID = { touristSpotId: 'spot-1', day: '', time: '', duration: '', cost: '' };

describe('addActivityFormSchema', () => {
  it('exige o ponto turístico', () => {
    expect(
      addActivityFormSchema.safeParse({ ...VALID, touristSpotId: '' }).error?.issues[0]?.message
    ).toBe('Escolha um ponto turístico.');
    expect(addActivityFormSchema.safeParse(VALID).success).toBe(true);
  });

  it('aceita custo com vírgula ou ponto e recusa texto', () => {
    expect(addActivityFormSchema.safeParse({ ...VALID, cost: '45,90' }).success).toBe(true);
    expect(addActivityFormSchema.safeParse({ ...VALID, cost: '45.9' }).success).toBe(true);
    expect(
      addActivityFormSchema.safeParse({ ...VALID, cost: 'caro' }).error?.issues[0]?.message
    ).toBe('Use só números, como 45 ou 45,90.');
  });

  it('pede dia e horário juntos', () => {
    const result = addActivityFormSchema.safeParse({ ...VALID, day: '2026-12-11' });
    expect(result.error?.issues[0]).toMatchObject({ path: ['time'] });
    expect(
      addActivityFormSchema.safeParse({ ...VALID, day: '2026-12-11', time: '18:00' }).success
    ).toBe(true);
  });
});
