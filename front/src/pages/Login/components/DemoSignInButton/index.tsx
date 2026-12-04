import { useNavigate } from 'react-router';
import Button from '@/components/Button';
import { env } from '@/constants/env';
import { demoCallbackPath } from '@/utils/demoLogin';

/**
 * "Entrar na conta de demonstração": só nos ambientes montados pelos scripts do monorepo, que
 * gravam o token em `VITE_DEMO_TOKEN`. Entra sem Google, na conta dona das viagens do seed.
 */
function DemoSignInButton() {
  const navigate = useNavigate();
  const token = env.VITE_DEMO_TOKEN;

  if (!token) {
    return null;
  }

  return (
    <Button onClick={() => void navigate(demoCallbackPath(token))} className="w-full">
      Entrar na conta de demonstração
    </Button>
  );
}

export default DemoSignInButton;
