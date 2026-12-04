import { Navigate, Outlet, useLocation } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { useIsAuthenticated } from '@/stores/useSessionStore';
import { withRedirect } from '@/utils/redirect';

/**
 * Rota que exige login. Sem sessão (ou quando ela acaba), manda para o login guardando a rota
 * atual, para voltar a ela depois de entrar.
 */
function RequireAuth() {
  const isAuthenticated = useIsAuthenticated();
  const { pathname, search } = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={withRedirect(ROUTES.login, pathname + search)} replace />;
  }

  return <Outlet />;
}

export default RequireAuth;
