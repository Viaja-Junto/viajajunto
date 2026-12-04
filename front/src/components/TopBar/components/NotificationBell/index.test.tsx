import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import NotificationBell from '@/components/TopBar/components/NotificationBell';
import { buildPage } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

const NOTE = {
  id: 'n1',
  tripId: 'trip-1',
  type: 'MEMBER_JOINED',
  actorId: 'u1',
  payload: { tripName: 'Férias no Sul', actorName: 'Ana' },
  read: false,
  readAt: null,
  createdAt: new Date().toISOString(),
};

function renderBell() {
  startSession();
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<NotificationBell />} />
      <Route path="/viagens/:tripId" element={<p>Página da viagem</p>} />
      <Route path="/notificacoes" element={<p>Todas as notificações</p>} />
    </Routes>
  );
}

describe('NotificationBell', () => {
  it('mostra as não lidas, abre o painel e leva para a viagem', async () => {
    let read = '';
    server.use(
      http.get(apiUrl('/notifications/unread-count'), () => HttpResponse.json({ unread: 12 })),
      http.get(apiUrl('/notifications'), () => HttpResponse.json(buildPage([NOTE]))),
      http.patch(apiUrl('/notifications/:id/read'), ({ params }) => {
        read = String(params.id);
        return HttpResponse.json({ ...NOTE, read: true, readAt: NOTE.createdAt });
      })
    );
    renderBell();

    const bell = await screen.findByRole('button', { name: 'Notificações, 12 não lidas' });
    expect(screen.getByText('9+')).toBeInTheDocument();
    await userEvent.click(bell);

    await userEvent.click(
      await screen.findByRole('button', { name: /Ana entrou em Férias no Sul\..*não lida/ })
    );
    expect(await screen.findByText('Página da viagem')).toBeInTheDocument();
    await waitFor(() => expect(read).toBe('n1'));
  });

  it('marca todas como lidas e avisa quando não há nada', async () => {
    let unread = 1;
    server.use(
      http.get(apiUrl('/notifications/unread-count'), () => HttpResponse.json({ unread })),
      http.get(apiUrl('/notifications'), () => HttpResponse.json(buildPage(unread ? [NOTE] : []))),
      http.patch(apiUrl('/notifications/read-all'), () => {
        unread = 0;
        return HttpResponse.json({ updated: 1 });
      })
    );
    renderBell();

    await userEvent.click(await screen.findByRole('button', { name: 'Notificações, 1 não lidas' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Marcar todas como lidas' }));
    expect(await screen.findByText('Nenhuma notificação por aqui.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notificações' })).toBeInTheDocument();
  });

  it('avisa quando a lista não carrega', async () => {
    server.use(http.get(apiUrl('/notifications'), () => new HttpResponse(null, { status: 500 })));
    renderBell();

    await userEvent.click(await screen.findByRole('button', { name: 'Notificações' }));
    expect(
      await screen.findByText('Não foi possível carregar as notificações.')
    ).toBeInTheDocument();
  });
});

describe('NotificationBell: ver todas', () => {
  it('leva para a tela de notificações', async () => {
    server.use(http.get(apiUrl('/notifications'), () => HttpResponse.json(buildPage([NOTE]))));
    renderBell();

    await userEvent.click(screen.getByRole('button', { name: 'Notificações' }));
    await userEvent.click(await screen.findByRole('link', { name: 'Ver todas' }));
    expect(await screen.findByText('Todas as notificações')).toBeInTheDocument();
  });
});
