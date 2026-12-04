import { describe, expect, it } from 'vitest';
import type { AppNotification } from '@/services/notifications/types';
import { formatRelativeTime, notificationMessage, notificationTarget } from '@/utils/notifications';

function build(type: string, payload: AppNotification['payload'] = {}): AppNotification {
  return {
    id: 'n1',
    tripId: 'trip-1',
    type,
    actorId: 'u1',
    payload: { tripName: 'Férias no Sul', actorName: 'Ana', ...payload },
    read: false,
    readAt: null,
    createdAt: '2026-12-03T12:00:00.000Z',
  };
}

describe('notificationMessage', () => {
  it.each([
    ['MEMBER_JOINED', {}, 'Ana entrou em Férias no Sul.'],
    ['MEMBER_REMOVED', {}, 'Ana tirou alguém de Férias no Sul.'],
    [
      'MEMBER_PERMISSION_CHANGED',
      { to: 'EDITOR' },
      'Ana mudou um papel em Férias no Sul: agora pode editar.',
    ],
    ['MEMBER_PERMISSION_CHANGED', {}, 'Ana mudou um papel em Férias no Sul.'],
    ['DESTINATION_ADDED', {}, 'Ana adicionou uma parada em Férias no Sul.'],
    ['DESTINATION_UPDATED', { action: 'reordered' }, 'Ana reorganizou o roteiro de Férias no Sul.'],
    ['DESTINATION_UPDATED', {}, 'Ana mudou uma parada em Férias no Sul.'],
    ['DESTINATION_REMOVED', {}, 'Ana removeu uma parada de Férias no Sul.'],
    ['ACTIVITY_ADDED', {}, 'Ana adicionou uma atividade em Férias no Sul.'],
    ['ACTIVITY_UPDATED', {}, 'Ana mudou uma atividade em Férias no Sul.'],
    ['ACTIVITY_REMOVED', {}, 'Ana removeu uma atividade de Férias no Sul.'],
    ['BUDGET_CHANGED', {}, 'Ana mudou o orçamento de Férias no Sul.'],
    ['TRIP_STATUS_CHANGED', { to: 'CONFIRMED' }, 'Ana marcou Férias no Sul como confirmada.'],
    ['TRIP_STATUS_CHANGED', {}, 'Ana mudou o status de Férias no Sul.'],
    ['EXPENSE_ADDED', {}, 'Ana registrou uma despesa em Férias no Sul.'],
    ['ALGO_NOVO', {}, 'Novidade em Férias no Sul.'],
  ])('%s', (type, payload, message) => {
    expect(notificationMessage(build(type, payload))).toBe(message);
  });

  it('mostra a despesa com o valor e usa textos padrão sem nomes', () => {
    expect(
      notificationMessage(build('EXPENSE_ADDED', { description: 'Jantar', amount: 240 }))
    ).toMatch(/Ana registrou “Jantar” de R\$\s240,00 em Férias no Sul\./);
    expect(notificationMessage({ ...build('MEMBER_JOINED'), payload: {} })).toBe(
      'Alguém entrou em uma viagem.'
    );
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');

  it('diz há quanto tempo', () => {
    expect(formatRelativeTime('2026-12-03T11:59:30.000Z', now)).toBe('agora');
    expect(formatRelativeTime('2026-12-03T11:55:00.000Z', now)).toBe('há 5 minutos');
    expect(formatRelativeTime('2026-12-03T10:00:00.000Z', now)).toBe('há 2 horas');
    expect(formatRelativeTime('2026-12-02T10:00:00.000Z', now)).toBe('ontem');
    expect(formatRelativeTime('2026-11-01T12:00:00.000Z', now)).toBe('1 nov');
  });
});

describe('notificationTarget', () => {
  it('leva para a viagem, ou a lugar nenhum sem viagem', () => {
    expect(notificationTarget(build('MEMBER_JOINED'))).toBe('/viagens/trip-1');
    expect(notificationTarget({ ...build('OUTRO'), tripId: null })).toBeNull();
  });
});
