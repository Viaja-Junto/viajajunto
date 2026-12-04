import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import RequireAuth from '@/components/RequireAuth';
import { renderWithProviders } from '@/test/render';
import { startSession } from '@/test/session';

function LoginProbe() {
  const { pathname, search } = useLocation();
  return <p>Login em {pathname + search}</p>;
}

function renderAt(route: string) {
  return renderWithProviders(
    <Routes>
      <Route element={<RequireAuth />}>
        <Route path="/viagens" element={<p>Minhas viagens</p>} />
      </Route>
      <Route path="/entrar" element={<LoginProbe />} />
    </Routes>,
    { route }
  );
}

describe('RequireAuth', () => {
  it('mostra a página para quem entrou', () => {
    startSession();
    renderAt('/viagens');

    expect(screen.getByText('Minhas viagens')).toBeInTheDocument();
  });

  it('manda para o login guardando a rota de volta', () => {
    renderAt('/viagens?aba=passadas');

    expect(
      screen.getByText('Login em /entrar?voltar=%2Fviagens%3Faba%3Dpassadas')
    ).toBeInTheDocument();
  });
});
