import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import GuestOnly from '@/components/GuestOnly';
import { renderWithProviders } from '@/test/render';
import { startSession } from '@/test/session';

function renderAt(route: string) {
  return renderWithProviders(
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/entrar" element={<p>Tela de login</p>} />
      </Route>
      <Route path="/" element={<p>Home</p>} />
      <Route path="/viagens" element={<p>Minhas viagens</p>} />
    </Routes>,
    { route }
  );
}

describe('GuestOnly', () => {
  it('mostra a tela para quem não entrou', () => {
    renderAt('/entrar');

    expect(screen.getByText('Tela de login')).toBeInTheDocument();
  });

  it('leva quem já entrou para a rota de volta', () => {
    startSession();
    renderAt('/entrar?voltar=%2Fviagens');

    expect(screen.getByText('Minhas viagens')).toBeInTheDocument();
  });

  it('ignora rota de volta externa', () => {
    startSession();
    renderAt('/entrar?voltar=https%3A%2F%2Fsite.com');

    expect(screen.getByText('Home')).toBeInTheDocument();
  });
});
