import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import Profile from '@/pages/Profile';
import { buildCurrentUser } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';
import { useSessionStore } from '@/stores/useSessionStore';

function useApi(countries: unknown[] = [{ country: 'Brasil', countryCode: 'BR', tripCount: 3 }]) {
  server.use(
    http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser())),
    http.get(apiUrl('/users/me/visited-countries'), () => HttpResponse.json(countries))
  );
}

function renderProfile() {
  startSession();
  return renderWithProviders(
    <Routes>
      <Route path="/perfil" element={<Profile />} />
      <Route path="/" element={<p>Início</p>} />
    </Routes>,
    { route: '/perfil' }
  );
}

describe('Profile', () => {
  it('mostra a conta e os países visitados, e salva o nome', async () => {
    useApi();
    let body: unknown = null;
    server.use(
      http.patch(apiUrl('/users/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(buildCurrentUser({ name: 'Ana Lima' }));
      })
    );
    renderProfile();

    expect(await screen.findByRole('heading', { level: 1, name: 'Ana Souza' })).toBeInTheDocument();
    expect(await screen.findByText('Brasil')).toBeInTheDocument();
    expect(screen.getByText('3 viagens')).toBeInTheDocument();

    const name = screen.getByRole('textbox', { name: 'Nome' });
    await userEvent.clear(name);
    await userEvent.type(name, 'Ana Lima');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Dados salvos')).toBeInTheDocument();
    expect(body).toEqual({ name: 'Ana Lima', email: 'ana@viajajunto.local' });
  });

  it('valida e traduz o e-mail já usado', async () => {
    useApi([]);
    server.use(http.patch(apiUrl('/users/:id'), () => new HttpResponse(null, { status: 409 })));
    renderProfile();

    const email = await screen.findByRole('textbox', { name: 'E-mail' });
    expect(await screen.findByText(/os países dela aparecem aqui/)).toBeInTheDocument();
    await userEvent.clear(email);
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(email).toHaveAccessibleDescription('Informe seu e-mail.');

    await userEvent.type(email, 'outra@viajajunto.local');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Esse e-mail já é de outra conta.');
  });

  it('não apaga a conta de quem ainda é dono de viagem', async () => {
    useApi([]);
    server.use(http.delete(apiUrl('/users/:id'), () => new HttpResponse(null, { status: 409 })));
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: 'Apagar minha conta' }));
    const dialog = screen.getByRole('dialog', { name: 'Apagar sua conta' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apagar conta' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      /ainda é dono de alguma viagem/
    );

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('apaga a conta, encerra a sessão e volta para o início', async () => {
    useApi([]);
    server.use(http.delete(apiUrl('/users/:id'), () => new HttpResponse(null, { status: 204 })));
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: 'Apagar minha conta' }));
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Apagar conta' })
    );

    expect(await screen.findByText('Início')).toBeInTheDocument();
    await waitFor(() => expect(useSessionStore.getState().accessToken).toBeNull());
  });

  it('avisa quando os países não carregam', async () => {
    server.use(
      http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser())),
      http.get(apiUrl('/users/me/visited-countries'), () => new HttpResponse(null, { status: 500 }))
    );
    renderProfile();

    expect(
      await screen.findByText('Não foi possível carregar os países agora.')
    ).toBeInTheDocument();
  });
});
