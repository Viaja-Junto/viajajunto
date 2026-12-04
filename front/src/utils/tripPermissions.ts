import type { TripRole } from '@/services/trips/types';

/** Dono e editor mexem no roteiro, nas atividades, no orçamento e nas despesas. Quem só lê (`VIEWER`) não. */
function canEditTrip(role: TripRole) {
  return role !== 'VIEWER';
}

export { canEditTrip };
