import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import BackLink from '@/components/BackLink';
import { renderWithProviders } from '@/test/render';

describe('BackLink', () => {
  it('sem tela anterior, vai para o destino padrão', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/perfil" element={<BackLink fallback="/" label="Voltar" />} />
        <Route path="/" element={<p>Início</p>} />
      </Routes>,
      { route: '/perfil' }
    );

    const link = screen.getByRole('link', { name: 'Voltar' });
    expect(link).toHaveAttribute('href', '/');
    await userEvent.click(link);
    expect(screen.getByText('Início')).toBeInTheDocument();
  });

  it('com tela anterior no app, volta para ela', async () => {
    window.history.replaceState({ idx: 1 }, '');
    renderWithProviders(
      <Routes>
        <Route path="/" element={<Link to="/perfil">Abrir perfil</Link>} />
        <Route path="/perfil" element={<BackLink fallback="/viagens" label="Voltar" />} />
        <Route path="/viagens" element={<p>Suas viagens</p>} />
      </Routes>
    );

    await userEvent.click(screen.getByRole('link', { name: 'Abrir perfil' }));
    await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(screen.getByRole('link', { name: 'Abrir perfil' })).toBeInTheDocument();
    window.history.replaceState(null, '');
  });
});
