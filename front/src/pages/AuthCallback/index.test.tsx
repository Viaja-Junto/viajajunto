import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import AuthCallback from '@/pages/AuthCallback';
import { useSessionStore } from '@/stores/useSessionStore';
import { renderWithProviders } from '@/test/render';
import { readRememberedRedirect, rememberRedirect } from '@/utils/redirect';

function renderCallback(hash: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/viagens" element={<p>Minhas viagens</p>} />
      <Route path="/entrar" element={<p>Login</p>} />
    </Routes>,
    { route: `/auth/callback${hash}` }
  );
}

describe('AuthCallback', () => {
  it('salva o token e volta para onde a pessoa estava', async () => {
    rememberRedirect('/viagens');
    renderCallback('#access_token=abc&token_type=Bearer&expires_in=3600');

    expect(await screen.findByText('Minhas viagens')).toBeInTheDocument();
    expect(useSessionStore.getState().accessToken).toBe('abc');
    expect(readRememberedRedirect()).toBe('/');
  });

  it('explica a falha e oferece voltar ao login', () => {
    renderCallback('#error=google_sign_in_failed');

    expect(
      screen.getByRole('heading', { name: 'Não deu para entrar com o Google.' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para o login' })).toHaveAttribute(
      'href',
      '/entrar'
    );
    expect(useSessionStore.getState().accessToken).toBeNull();
  });
});
