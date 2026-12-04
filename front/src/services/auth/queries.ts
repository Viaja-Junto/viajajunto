import { useMutation, useQuery } from '@tanstack/react-query';
import { env } from '@/constants/env';
import { getCurrentUser, logout } from '@/services/auth';
import { useIsAuthenticated, useSessionStore } from '@/stores/useSessionStore';

const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

/** Usuário logado (`/auth/me`). Só busca quando há sessão. */
function useCurrentUser() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => getCurrentUser(signal),
    enabled: isAuthenticated,
  });
}

/**
 * A sessão é a da conta de demonstração? O "Sair" dela não chama a API: o logout da API revoga
 * todos os tokens da conta, e o botão "Entrar na conta de demonstração" deixaria de funcionar.
 */
function isDemoSession() {
  const token = useSessionStore.getState().accessToken;
  return Boolean(env.VITE_DEMO_TOKEN) && token === env.VITE_DEMO_TOKEN;
}

/** Sai de todos os dispositivos. A sessão local acaba mesmo se a API falhar. */
function useLogout() {
  const signOut = useSessionStore((state) => state.signOut);

  return useMutation({
    mutationFn: () => (isDemoSession() ? Promise.resolve() : logout()),
    onSettled: signOut,
  });
}

export { authKeys, useCurrentUser, useLogout };
