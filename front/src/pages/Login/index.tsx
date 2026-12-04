import { useSearchParams } from 'react-router';
import AuthCard from '@/components/AuthCard';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { env } from '@/constants/env';
import { REDIRECT_PARAM, ROUTES } from '@/constants/routes';
import DemoSignInButton from '@/pages/Login/components/DemoSignInButton';
import { pageTitle } from '@/utils/pageTitle';
import { getSafeRedirect } from '@/utils/redirect';

/**
 * Entrar. O back dos colegas (viaja-junto.server) só tem login com Google: não há cadastro nem
 * senha, e a conta é criada no primeiro acesso.
 */
function Login() {
  const [searchParams] = useSearchParams();
  const returnsToPage = getSafeRedirect(searchParams.get(REDIRECT_PARAM)) !== ROUTES.home;

  return (
    <AuthCard
      showBack
      title="Entrar"
      description={
        returnsToPage
          ? 'Entre com a sua conta Google para continuar de onde parou.'
          : 'Entre com a sua conta Google para planejar as viagens com a turma.'
      }
    >
      <title>{pageTitle('Entrar')}</title>
      <div className="flex flex-col gap-sm">
        <DemoSignInButton />
        {env.VITE_GOOGLE_AUTH_ENABLED && <GoogleSignInButton />}
        {!env.VITE_GOOGLE_AUTH_ENABLED && !env.VITE_DEMO_TOKEN && (
          <p className="m-0 text-on-surface-muted type-body">
            O login com Google ainda não está ligado neste ambiente.
          </p>
        )}
      </div>
    </AuthCard>
  );
}

export default Login;
