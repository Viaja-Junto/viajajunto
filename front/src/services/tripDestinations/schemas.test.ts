import { describe, expect, it } from 'vitest';
import { addStopFormSchema } from '@/services/tripDestinations/schemas';

describe('addStopFormSchema', () => {
  it('exige o destino e aceita datas vazias', () => {
    expect(
      addStopFormSchema.parse({ destinationId: 'dest-1', arrival: '', departure: '' })
    ).toEqual({
      destinationId: 'dest-1',
    });

    const result = addStopFormSchema.safeParse({ destinationId: '', arrival: '', departure: '' });
    expect(result.error?.issues[0]?.message).toBe('Escolha um destino da lista.');
  });

  it('não deixa a saída antes da chegada', () => {
    const result = addStopFormSchema.safeParse({
      destinationId: 'dest-1',
      arrival: '2026-12-14',
      departure: '2026-12-10',
    });

    expect(result.error?.issues[0]).toMatchObject({
      path: ['departure'],
      message: 'A saída não pode ser antes da chegada.',
    });
  });
});
