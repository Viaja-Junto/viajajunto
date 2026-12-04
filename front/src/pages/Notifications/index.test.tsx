import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import Notifications from '@/pages/Notifications';
import type { AppNotification } from '@/services/notifications/types';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

function buildNote(id: string, overrides: Partial<AppNotification> = {}): AppNotification {
  return {
    id,
    tripId: 'trip-1',
    type: 'MEMBER_JOINED',
    actorId: 'u1',
    payload: { tripName: 'Férias no Sul', actorName: `Pessoa ${id}` },
    read: true,
    readAt: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function page(data: AppNotification[], pageNumber: number, hasNext: boolean) {
  return {
    data,
    meta: {
      page: pageNumber,
      limit: 20,
      total: 21,
      totalPages: 2,
      hasNext,
      hasPrevious: pageNumber > 1,
    },
  };
}

function renderPage() {
  startSession();
  return renderWithProviders(
    <Routes>
      <Route path="/notificacoes" element={<Notifications />} />
      <Route path="/viagens/:tripId" element={<p>Página da viagem</p>} />
    </Routes>,
    { route: '/notificacoes' }
  );
}

describe('Notifications', () => {
  it('lista em páginas com "Mostrar mais"', async () => {
    const first = Array.from({ length: 20 }, (_, index) => buildNote(`a${index}`));
    server.use(
      http.get(apiUrl('/notifications'), ({ request }) => {
        const pageNumber = Number(new URL(request.url).searchParams.get('page'));
        return HttpResponse.json(
          pageNumber === 1 ? page(first, 1, true) : page([buildNote('b0')], 2, false)
        );
      })
    );
    renderPage();

    expect(screen.getByLabelText('Carregando notificações')).toHaveAttribute('aria-busy', 'true');
    expect(await screen.findByText(/Pessoa a0 entrou/)).toBeInTheDocument();
    expect(screen.getByText('Tudo lido por aqui.')).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Notificações · ViajaJunto'));

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar mais' }));
    expect(await screen.findByText(/Pessoa b0 entrou/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mostrar mais' })).not.toBeInTheDocument();
  });

  it('marca todas como lidas', async () => {
    let unread = 2;
    server.use(
      http.get(apiUrl('/notifications/unread-count'), () => HttpResponse.json({ unread })),
      http.get(apiUrl('/notifications'), () =>
        HttpResponse.json(page([buildNote('a', { read: unread === 0 })], 1, false))
      ),
      http.patch(apiUrl('/notifications/read-all'), () => {
        unread = 0;
        return HttpResponse.json({ updated: 2 });
      })
    );
    renderPage();

    expect(await screen.findByText('2 não lidas.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Marcar todas como lidas' }));
    expect(await screen.findByText('Tudo lido por aqui.')).toBeInTheDocument();
  });

  it('abrir uma não lida marca como lida e leva para a viagem', async () => {
    let read = '';
    server.use(
      http.get(apiUrl('/notifications'), () =>
        HttpResponse.json(
          page(
            [
              buildNote('parada', {
                type: 'DESTINATION_ADDED',
                payload: { tripName: 'Férias no Sul', actorName: 'Bruno' },
                read: false,
              }),
            ],
            1,
            false
          )
        )
      ),
      http.patch(apiUrl('/notifications/:id/read'), ({ params }) => {
        read = String(params.id);
        return HttpResponse.json(buildNote('parada', { read: true }));
      })
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: /adicionou uma parada.*não lida/ })
    );
    expect(await screen.findByText('Página da viagem')).toBeInTheDocument();
    await waitFor(() => expect(read).toBe('parada'));
  });

  it('mostra o vazio e o erro', async () => {
    server.use(http.get(apiUrl('/notifications'), () => HttpResponse.json(page([], 1, false))));
    const { unmount } = renderPage();
    expect(await screen.findByText(/Nenhuma notificação por aqui/)).toBeInTheDocument();
    unmount();

    server.use(http.get(apiUrl('/notifications'), () => new HttpResponse(null, { status: 500 })));
    renderPage();
    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });
});
