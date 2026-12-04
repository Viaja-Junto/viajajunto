import { describe, expect, it } from 'vitest';
import { buildTrip } from '@/test/fixtures';
import { pickNextTrip } from '@/utils/nextTrip';

describe('pickNextTrip', () => {
  it('pega a viagem não concluída que começa mais cedo, a partir de hoje', () => {
    const trips = [
      buildTrip({ id: 'concluida', status: 'COMPLETED', startDate: '2026-12-05T00:00:00.000Z' }),
      buildTrip({ id: 'depois', startDate: '2027-02-12T00:00:00.000Z', endDate: null }),
      buildTrip({ id: 'proxima', startDate: '2026-12-10T00:00:00.000Z' }),
      buildTrip({ id: 'sem-data', startDate: null, endDate: null }),
      buildTrip({
        id: 'passou',
        startDate: '2026-11-01T00:00:00.000Z',
        endDate: '2026-11-05T00:00:00.000Z',
      }),
    ];

    expect(pickNextTrip(trips, '2026-12-03')?.id).toBe('proxima');
  });

  it('conta a viagem que está acontecendo e devolve null sem nenhuma', () => {
    const now = buildTrip({
      id: 'agora',
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2026-12-08T00:00:00.000Z',
    });

    expect(pickNextTrip([now], '2026-12-03')?.id).toBe('agora');
    expect(pickNextTrip([], '2026-12-03')).toBeNull();
  });
});
