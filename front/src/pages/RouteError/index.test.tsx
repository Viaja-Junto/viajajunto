import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RouteError from '@/pages/RouteError';
import { reloadPage } from '@/utils/browser';

vi.mock('@/utils/browser', () => ({ reloadPage: vi.fn() }));

function renderError(error: Error) {
  function Broken(): never {
    throw error;
  }
  const router = createMemoryRouter([{ path: '/', Component: Broken, ErrorBoundary: RouteError }]);

  return render(<RouterProvider router={router} />);
}

beforeEach(() => {
  // O React avisa no console sobre o erro capturado; aqui ele é esperado.
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('RouteError', () => {
  it('explica o problema e recarrega a página', async () => {
    renderError(new Error('x is undefined'));

    expect(
      screen.getByRole('heading', { name: 'Esta página teve um problema.' })
    ).toBeInTheDocument();
    expect(screen.queryByText('x is undefined')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para o início' })).toHaveAttribute('href', '/');
    await waitFor(() => expect(document.title).toBe('Erro · ViajaJunto'));

    await userEvent.click(screen.getByRole('button', { name: 'Recarregar a página' }));
    expect(reloadPage).toHaveBeenCalledOnce();
  });

  it('avisa da versão nova quando o código da página não baixa', () => {
    renderError(new TypeError('Failed to fetch dynamically imported module: /assets/Trips.js'));

    expect(
      screen.getByRole('heading', { name: 'Saiu uma versão nova do ViajaJunto.' })
    ).toBeInTheDocument();
  });
});
