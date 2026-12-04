import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { useDismiss } from '@/hooks/useDismiss';
import { useCurrentUser, useLogout } from '@/services/auth/queries';

/** Estado do menu da conta: abrir e fechar, usuário logado e sair. */
function useUserMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const user = useCurrentUser();
  const logout = useLogout();

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useDismiss(containerRef, open, close);

  function toggle() {
    setOpen((current) => !current);
  }

  // Vai para a Home antes de sair: ao acabar a sessão este menu some da tela, e uma página
  // protegida mandaria para o login.
  function signOut() {
    void navigate(ROUTES.home);
    logout.mutate();
  }

  return { open, toggle, containerRef, triggerRef, user, signOut, signingOut: logout.isPending };
}

export { useUserMenu };
