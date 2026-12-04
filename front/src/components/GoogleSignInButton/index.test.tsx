import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { env } from '@/constants/env';
import { API_URL } from '@/services/api';
import { renderWithProviders } from '@/test/render';
import { navigateTo } from '@/utils/browser';
import { readRememberedRedirect } from '@/utils/redirect';

vi.mock('@/utils/browser', () => ({ navigateTo: vi.fn(), reloadPage: vi.fn() }));

afterEach(() => {
  env.VITE_GOOGLE_AUTH_ENABLED = false;
});

describe('GoogleSignInButton', () => {
  it('some quando o Google não está configurado', () => {
    renderWithProviders(<GoogleSignInButton />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('vai para o Google guardando a rota de volta', async () => {
    env.VITE_GOOGLE_AUTH_ENABLED = true;
    renderWithProviders(<GoogleSignInButton />, { route: '/entrar?voltar=%2Fviagens' });

    await userEvent.click(screen.getByRole('button', { name: 'Continuar com Google' }));

    expect(navigateTo).toHaveBeenCalledWith(`${API_URL}/auth/google`);
    expect(readRememberedRedirect()).toBe('/viagens');
  });
});
