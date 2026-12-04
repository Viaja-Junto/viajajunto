import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GuestOnly from '@/components/GuestOnly';
import { env } from '@/constants/env';
import Login from '@/pages/Login';
import { API_URL } from '@/services/api';
import { renderWithProviders } from '@/test/render';
import { navigateTo } from '@/utils/browser';
import { readRememberedRedirect } from '@/utils/redirect';

vi.mock('@/utils/browser', () => ({ navigateTo: vi.fn(), reloadPage: vi.fn() }));

function renderLogin(route = '/entrar') {
  return renderWithProviders(
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/entrar" element={<Login />} />
      </Route>
      <Route path="/" element={<p>Home</p>} />
      <Route path="/auth/callback" element={<p>Retorno do login</p>} />
    </Routes>,
    { route }
  );
}

afterEach(() => {
  env.VITE_GOOGLE_AUTH_ENABLED = false;
  env.VITE_DEMO_TOKEN = undefined;
});

describe('Login', () => {
  it('entra só com o Google, guardando a rota de volta', async () => {
    env.VITE_GOOGLE_AUTH_ENABLED = true;
    renderLogin('/entrar?voltar=%2Fviagens');

    expect(
      screen.getByText('Entre com a sua conta Google para continuar de onde parou.')
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Senha')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Criar conta' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Continuar com Google' }));

    expect(navigateTo).toHaveBeenCalledWith(`${API_URL}/auth/google`);
    expect(readRememberedRedirect()).toBe('/viagens');
  });

  it('só fala em "continuar" quando há para onde voltar', () => {
    env.VITE_GOOGLE_AUTH_ENABLED = true;
    renderLogin('/entrar?voltar=%2F');

    expect(
      screen.getByText('Entre com a sua conta Google para planejar as viagens com a turma.')
    ).toBeInTheDocument();
  });

  it('avisa quando o Google não está ligado no ambiente', () => {
    renderLogin();

    expect(
      screen.getByText('O login com Google ainda não está ligado neste ambiente.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continuar com Google' })).not.toBeInTheDocument();
  });

  it('entra na conta de demonstração quando o ambiente tem o token', async () => {
    env.VITE_DEMO_TOKEN = 'token-da-demo';
    renderLogin();

    expect(
      screen.queryByText('O login com Google ainda não está ligado neste ambiente.')
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na conta de demonstração' }));
    expect(await screen.findByText('Retorno do login')).toBeInTheDocument();
  });

  it('tem "Voltar" para sair do login sem entrar', async () => {
    renderLogin();

    await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });
});
