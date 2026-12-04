import { useMutation, useQuery } from '@tanstack/react-query';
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

/** Sai de todos os dispositivos. A sessão local acaba mesmo se a API falhar. */
function useLogout() {
  const signOut = useSessionStore((state) => state.signOut);

  return useMutation({ mutationFn: logout, onSettled: signOut });
}

export { authKeys, useCurrentUser, useLogout };
