import { Navigate, Outlet, useSearchParams } from 'react-router';
import { REDIRECT_PARAM } from '@/constants/routes';
import { useIsAuthenticated } from '@/stores/useSessionStore';
import { getSafeRedirect } from '@/utils/redirect';

/** Telas de visitante (entrar, criar conta). Quem já entrou vai para a rota de volta ou para a Home. */
function GuestOnly() {
  const isAuthenticated = useIsAuthenticated();
  const [searchParams] = useSearchParams();

  if (isAuthenticated) {
    return <Navigate to={getSafeRedirect(searchParams.get(REDIRECT_PARAM))} replace />;
  }

  return <Outlet />;
}

export default GuestOnly;
