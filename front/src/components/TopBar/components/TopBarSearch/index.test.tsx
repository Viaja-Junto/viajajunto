import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import TopBarSearch from '@/components/TopBar/components/TopBarSearch';
import { renderWithProviders } from '@/test/render';

function CurrentUrl() {
  const { pathname, search } = useLocation();
  return <p>{`Em ${pathname}${search}`}</p>;
}

function renderSearch() {
  return renderWithProviders(
    <>
      <TopBarSearch />
      <input aria-label="Outro campo" />
      <Routes>
        <Route path="*" element={<CurrentUrl />} />
      </Routes>
    </>
  );
}

describe('TopBarSearch', () => {
  it('no celular, a lupa é um link para a tela de busca', () => {
    renderSearch();

    expect(screen.getByRole('link', { name: 'Buscar lugares' })).toHaveAttribute('href', '/buscar');
  });

  it('a lupa abre o campo com o foco, e o Enter leva para a busca com o termo', async () => {
    renderSearch();

    await userEvent.click(screen.getByRole('button', { name: 'Buscar lugares' }));
    const input = screen.getByRole('searchbox', { name: 'Buscar lugares' });
    expect(input).toHaveFocus();

    await userEvent.type(input, 'Gramado{Enter}');
    expect(screen.getByText('Em /buscar?q=Gramado')).toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('Enter com o campo vazio só abre a tela de busca', async () => {
    renderSearch();

    await userEvent.click(screen.getByRole('button', { name: 'Buscar lugares' }));
    await userEvent.keyboard('{Enter}');

    expect(screen.getByText('Em /buscar')).toBeInTheDocument();
  });

  it('Esc fecha e devolve o foco para a lupa', async () => {
    renderSearch();

    await userEvent.click(screen.getByRole('button', { name: 'Buscar lugares' }));
    await userEvent.type(screen.getByRole('searchbox'), 'Rio{Escape}');

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar lugares' })).toHaveFocus();
  });

  it('"/" abre o campo, mas não enquanto a pessoa digita em outro campo', async () => {
    renderSearch();

    await userEvent.click(screen.getByRole('textbox', { name: 'Outro campo' }));
    await userEvent.keyboard('/');
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();

    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.keyboard('/');
    expect(screen.getByRole('searchbox', { name: 'Buscar lugares' })).toHaveFocus();
  });

  it('sair do campo vazio fecha', async () => {
    renderSearch();

    await userEvent.click(screen.getByRole('button', { name: 'Buscar lugares' }));
    await userEvent.click(screen.getByRole('textbox', { name: 'Outro campo' }));

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });
});
