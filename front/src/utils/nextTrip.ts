import type { Trip } from '@/services/trips/types';

/**
 * A próxima viagem: a que ainda não foi concluída e começa mais cedo a partir de hoje (incluindo
 * a que está acontecendo). Viagem sem data de ida não entra: não dá para dizer que é a próxima.
 */
function pickNextTrip(trips: Trip[], today: string) {
  const upcoming = trips.filter(
    (trip) =>
      trip.status !== 'COMPLETED' &&
      trip.startDate !== null &&
      (trip.endDate ?? trip.startDate).slice(0, 10) >= today
  );

  return upcoming.sort((a, b) => (a.startDate ?? '').localeCompare(b.startDate ?? ''))[0] ?? null;
}

export { pickNextTrip };
