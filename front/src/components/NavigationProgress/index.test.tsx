import { act, render, screen } from '@testing-library/react';
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import NavigationProgress from '@/components/NavigationProgress';

function Layout() {
  return (
    <>
      <NavigationProgress />
      <Link to="/lenta">Ir</Link>
      <Outlet />
    </>
  );
}

describe('NavigationProgress', () => {
  it('aparece só enquanto a próxima página carrega', async () => {
    let finishLoading: (() => void) | undefined;
    const pageLoaded = new Promise<void>((resolve) => {
      finishLoading = resolve;
    });
    const router = createMemoryRouter([
      {
        Component: Layout,
        children: [
          { path: '/', element: <p>Início</p> },
          {
            path: '/lenta',
            lazy: async () => {
              await pageLoaded;
              return { element: <p>Página lenta</p> };
            },
          },
        ],
      },
    ]);
    render(<RouterProvider router={router} />);

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    act(() => {
      void router.navigate('/lenta');
    });
    expect(
      await screen.findByRole('progressbar', { name: 'Carregando página' })
    ).toBeInTheDocument();

    await act(async () => {
      finishLoading?.();
      await pageLoaded;
    });
    expect(await screen.findByText('Página lenta')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
