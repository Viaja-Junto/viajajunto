import { tripPath } from '@/constants/routes';
import type { AppNotification } from '@/services/notifications/types';
import { formatMoney } from '@/utils/money';

type Payload = AppNotification['payload'];

function text(payload: Payload, key: string) {
  const value = payload[key];
  return typeof value === 'string' && value ? value : null;
}

const ROLE_TEXT: Record<string, string> = {
  EDITOR: 'pode editar',
  VIEWER: 'só acompanha',
};

const STATUS_TEXT: Record<string, string> = {
  PLANNING: 'Planejando',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Concluída',
};

type Builder = (who: string, trip: string, payload: Payload) => string;

/** Frase de cada tipo. A API manda os dados (nomes, valores), e o texto é montado aqui, em pt-BR. */
const MESSAGES: Record<string, Builder> = {
  MEMBER_JOINED: (who, trip) => `${who} entrou em ${trip}.`,
  MEMBER_REMOVED: (who, trip) => `${who} tirou alguém de ${trip}.`,
  MEMBER_PERMISSION_CHANGED: (who, trip, payload) => {
    const role = ROLE_TEXT[text(payload, 'to') ?? ''];
    return role
      ? `${who} mudou um papel em ${trip}: agora ${role}.`
      : `${who} mudou um papel em ${trip}.`;
  },
  DESTINATION_ADDED: (who, trip) => `${who} adicionou uma parada em ${trip}.`,
  DESTINATION_UPDATED: (who, trip, payload) =>
    text(payload, 'action') === 'reordered'
      ? `${who} reorganizou o roteiro de ${trip}.`
      : `${who} mudou uma parada em ${trip}.`,
  DESTINATION_REMOVED: (who, trip) => `${who} removeu uma parada de ${trip}.`,
  ACTIVITY_ADDED: (who, trip) => `${who} adicionou uma atividade em ${trip}.`,
  ACTIVITY_UPDATED: (who, trip) => `${who} mudou uma atividade em ${trip}.`,
  ACTIVITY_REMOVED: (who, trip) => `${who} removeu uma atividade de ${trip}.`,
  BUDGET_CHANGED: (who, trip) => `${who} mudou o orçamento de ${trip}.`,
  TRIP_STATUS_CHANGED: (who, trip, payload) => {
    const status = STATUS_TEXT[text(payload, 'to') ?? text(payload, 'status') ?? ''];
    return status
      ? `${who} marcou ${trip} como ${status.toLowerCase()}.`
      : `${who} mudou o status de ${trip}.`;
  },
  EXPENSE_ADDED: (who, trip, payload) => {
    const description = text(payload, 'description');
    const amount = typeof payload.amount === 'number' ? payload.amount : null;
    const what = description ? `“${description}”` : 'uma despesa';
    const value =
      amount === null ? '' : ` de ${formatMoney(amount, text(payload, 'currency') ?? 'BRL')}`;
    return `${who} registrou ${what}${value} em ${trip}.`;
  },
};

/** Texto da notificação. Tipo que o front não conhece ainda vira uma frase genérica. */
function notificationMessage(notification: AppNotification) {
  const who = text(notification.payload, 'actorName') ?? 'Alguém';
  const trip = text(notification.payload, 'tripName') ?? 'uma viagem';
  const build = MESSAGES[notification.type];

  return build ? build(who, trip, notification.payload) : `Novidade em ${trip}.`;
}

const RELATIVE = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
const DATE = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

/** "agora", "há 5 minutos", "há 2 horas", "ontem", "há 3 dias" ou "12 nov". */
function formatRelativeTime(iso: string, now = new Date()) {
  const diff = now.getTime() - new Date(iso).getTime();

  if (diff < MINUTE) {
    return 'agora';
  }

  if (diff < HOUR) {
    return RELATIVE.format(-Math.floor(diff / MINUTE), 'minute');
  }

  if (diff < DAY) {
    return RELATIVE.format(-Math.floor(diff / HOUR), 'hour');
  }

  if (diff < WEEK) {
    return RELATIVE.format(-Math.floor(diff / DAY), 'day');
  }

  return DATE.format(new Date(iso)).replaceAll('.', '').replaceAll(' de ', ' ');
}

/**
 * Para onde a notificação leva: a viagem. `null` quando não há para onde ir.
 */
function notificationTarget({ tripId }: AppNotification) {
  return tripId ? tripPath(tripId) : null;
}

export { formatRelativeTime, notificationMessage, notificationTarget };
