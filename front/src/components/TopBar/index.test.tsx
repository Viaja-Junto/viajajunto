import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import TopBar from '@/components/TopBar';
import { env } from '@/constants/env';
import { useSessionStore } from '@/stores/useSessionStore';
import { buildCurrentUser } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession, TEST_TOKEN } from '@/test/session';

function useCurrentUserHandler() {
  server.use(http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser())));
}

function renderTopBar(route = '/') {
  return renderWithProviders(
    <>
      <TopBar />
      <Routes>
        <Route path="/" element={<p>Home</p>} />
        <Route path="/outra" element={<p>Outra</p>} />
      </Routes>
      <button type="button">Fora do menu</button>
    </>,
    { route }
  );
}

afterEach(() => {
  env.VITE_DEMO_TOKEN = undefined;
});

describe('TopBar', () => {
  it('mostra "Entrar" para visitante', () => {
    renderTopBar();

    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
  });

  it('não repete o "Entrar" nas telas de login e cadastro', () => {
    renderTopBar('/entrar');

    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
  });

  it('mostra "Viagens" antes de "Descobrir" só para quem entrou', async () => {
    renderTopBar();
    expect(screen.queryByRole('link', { name: 'Viagens' })).not.toBeInTheDocument();
  });

  it('leva quem entrou para as viagens', async () => {
    startSession();
    useCurrentUserHandler();
    renderTopBar();

    const links = within(screen.getByRole('navigation', { name: 'Principal' })).getAllByRole(
      'link'
    );
    expect(links.map((link) => link.textContent)).toEqual(['Descobrir', 'Viagens']);
    expect(links[1]).toHaveAttribute('href', '/viagens');
    await screen.findByRole('button', { name: 'Conta de Ana Souza' });
  });

  it('mostra o avatar de quem entrou e abre os dados da conta', async () => {
    startSession();
    useCurrentUserHandler();
    renderTopBar();

    const trigger = await screen.findByRole('button', { name: 'Conta de Ana Souza' });
    expect(trigger).toHaveTextContent('AS');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('ana@viajajunto.local')).toBeInTheDocument();
  });

  it('fecha com Esc e ao clicar fora', async () => {
    startSession();
    useCurrentUserHandler();
    renderTopBar();
    const trigger = await screen.findByRole('button', { name: 'Conta de Ana Souza' });

    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: 'Fora do menu' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('sai da conta e volta para a Home', async () => {
    startSession();
    useCurrentUserHandler();
    server.use(http.post(apiUrl('/auth/logout'), () => new HttpResponse(null, { status: 204 })));
    renderTopBar('/outra');

    await userEvent.click(await screen.findByRole('button', { name: 'Conta de Ana Souza' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(useSessionStore.getState().accessToken).toBeNull());
    expect(await screen.findByText('Home')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('na conta de demonstração, sai sem revogar o token na API', async () => {
    env.VITE_DEMO_TOKEN = TEST_TOKEN;
    startSession();
    useCurrentUserHandler();
    // Sem handler de /auth/logout: se a API fosse chamada, o teste quebraria.
    renderTopBar('/outra');

    await userEvent.click(await screen.findByRole('button', { name: 'Conta de Ana Souza' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(useSessionStore.getState().accessToken).toBeNull());
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });

  it('usa um nome genérico se /auth/me falhar', async () => {
    startSession();
    server.use(http.get(apiUrl('/auth/me'), () => new HttpResponse(null, { status: 500 })));
    renderTopBar();

    expect(await screen.findByRole('button', { name: 'Conta de Sua conta' })).toBeInTheDocument();
  });
});
