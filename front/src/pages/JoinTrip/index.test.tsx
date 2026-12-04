import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import JoinTrip from '@/pages/JoinTrip';
import { buildTrip } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

function renderJoin(route = '/viagens/entrar') {
  startSession();
  return renderWithProviders(
    <Routes>
      <Route path="/viagens/entrar" element={<JoinTrip />} />
      <Route path="/viagens/:tripId" element={<p>Página da viagem</p>} />
    </Routes>,
    { route }
  );
}

function codeField() {
  return screen.getByRole('textbox', { name: 'Código do convite' });
}

describe('JoinTrip', () => {
  it('traz o código do link, entra e abre a viagem', async () => {
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trips/join'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(buildTrip({ id: 'trip-9', role: 'VIEWER' }), { status: 201 });
      })
    );
    renderJoin('/viagens/entrar?codigo=serra234');

    expect(codeField()).toHaveValue('serra234');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na viagem' }));

    expect(await screen.findByText('Página da viagem')).toBeInTheDocument();
    expect(body).toEqual({ code: 'SERRA234' });
  });

  it('valida o código antes de enviar', async () => {
    renderJoin();

    await userEvent.click(screen.getByRole('button', { name: 'Entrar na viagem' }));
    expect(codeField()).toHaveAccessibleDescription('O código tem 8 letras e números.');
  });

  it.each([
    [404, 'Não encontramos viagem com esse código. Confira com quem te convidou.'],
    [409, 'Você já faz parte dessa viagem.'],
    [500, 'O servidor teve um problema ao carregar. Tente de novo em instantes.'],
  ])('traduz o erro %i', async (status, message) => {
    server.use(http.post(apiUrl('/trips/join'), () => new HttpResponse(null, { status })));
    renderJoin();

    await userEvent.type(codeField(), 'SERRA234');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na viagem' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });
});
