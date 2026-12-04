import { useSearchParams } from 'react-router';
import googleIcon from '@/assets/google.svg';
import Button from '@/components/Button';
import { env } from '@/constants/env';
import { REDIRECT_PARAM } from '@/constants/routes';
import { getGoogleSignInUrl } from '@/services/auth';
import { navigateTo } from '@/utils/browser';
import { rememberRedirect } from '@/utils/redirect';

/** "Continuar com Google". Some quando o Google não está configurado (`VITE_GOOGLE_AUTH_ENABLED`). */
function GoogleSignInButton() {
  const [searchParams] = useSearchParams();

  if (!env.VITE_GOOGLE_AUTH_ENABLED) {
    return null;
  }

  function handleClick() {
    rememberRedirect(searchParams.get(REDIRECT_PARAM));
    navigateTo(getGoogleSignInUrl());
  }

  return (
    <Button variant="soft" onClick={handleClick} className="w-full">
      {/* Logo oficial do Google, com as cores da marca (exceção às cores do DS). */}
      <img src={googleIcon} alt="" aria-hidden width={18} height={18} className="size-4.5" />
      Continuar com Google
    </Button>
  );
}

export default GoogleSignInButton;
