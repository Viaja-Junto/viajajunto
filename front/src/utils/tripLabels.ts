import type { Trip, TripRole, TripStatus } from '@/services/trips/types';
import { daysUntil } from '@/utils/date';

const STATUS_LABELS: Record<TripStatus, string> = {
  PLANNING: 'Planejando',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Concluída',
};

/** Rótulos do filtro, no plural. */
const STATUS_FILTER_LABELS: Record<TripStatus, string> = {
  PLANNING: 'Planejando',
  CONFIRMED: 'Confirmadas',
  COMPLETED: 'Concluídas',
};

/** O que o papel permite, dito para quem foi convidado. O criador não precisa de rótulo. */
const ROLE_LABELS: Record<TripRole, string | null> = {
  OWNER: null,
  EDITOR: 'você pode editar',
  VIEWER: 'só leitura',
};

/** O mesmo, sozinho numa pílula (página da viagem). */
const ROLE_PILL_LABELS: Record<TripRole, string | null> = {
  OWNER: null,
  EDITOR: 'Você pode editar',
  VIEWER: 'Só leitura',
};

/** Papel de cada pessoa na lista "Quem vai". */
const PEOPLE_ROLE_LABELS: Record<TripRole, string> = {
  OWNER: 'Criou a viagem',
  EDITOR: 'Pode editar',
  VIEWER: 'Só acompanha',
};

/** "Planejando, faltam N dias" enquanto a ida está no futuro (DS: pill-live). */
function getPlanningLabel(startDate: string | null, today?: Date) {
  const days = startDate ? daysUntil(startDate, today) : null;

  if (days === null || days < 0) {
    return STATUS_LABELS.PLANNING;
  }

  if (days === 0) {
    return 'Planejando, começa hoje';
  }

  return days === 1 ? 'Planejando, falta 1 dia' : `Planejando, faltam ${days} dias`;
}

function getStatusLabel({ status, startDate }: Pick<Trip, 'status' | 'startDate'>, today?: Date) {
  return status === 'PLANNING' ? getPlanningLabel(startDate, today) : STATUS_LABELS[status];
}

export {
  getStatusLabel,
  PEOPLE_ROLE_LABELS,
  ROLE_LABELS,
  STATUS_LABELS,
  ROLE_PILL_LABELS,
  STATUS_FILTER_LABELS,
};
