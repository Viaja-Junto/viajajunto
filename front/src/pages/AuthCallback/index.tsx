import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import AuthCard from '@/components/AuthCard';
import { buttonClasses } from '@/components/Button/styles';
import { ROUTES } from '@/constants/routes';
import { useSessionStore } from '@/stores/useSessionStore';
import { parseAuthFragment } from '@/utils/authFragment';
import { pageTitle } from '@/utils/pageTitle';
import { forgetRememberedRedirect, readRememberedRedirect } from '@/utils/redirect';

/** Volta do login com Google: salva o token e leva para onde a pessoa estava. */
function AuthCallback() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const signIn = useSessionStore((state) => state.signIn);
  const [result] = useState(() => parseAuthFragment(hash));

  useEffect(() => {
    if (result.status !== 'success') {
      return;
    }

    signIn(result.token);
    const redirectTo = readRememberedRedirect();
    forgetRememberedRedirect();
    // replace: o token sai do histórico e da barra de endereço.
    void navigate(redirectTo, { replace: true });
  }, [result, signIn, navigate]);

  if (result.status === 'success') {
    return (
      <AuthCard title="Entrando…">
        <title>{pageTitle('Entrando')}</title>
        <output className="text-on-surface-muted type-body">Só um instante.</output>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Não deu para entrar com o Google."
      description="O acesso foi negado ou expirou. Tente de novo."
    >
      <title>{pageTitle('Erro ao entrar')}</title>
      <Link to={ROUTES.login} replace className={buttonClasses('primary', 'w-full')}>
        Voltar para o login
      </Link>
    </AuthCard>
  );
}

export default AuthCallback;
