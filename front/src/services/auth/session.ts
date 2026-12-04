import type { QueryClient } from '@tanstack/react-query';
import { useSessionStore } from '@/stores/useSessionStore';

/**
 * Ao sair (logout, 401 ou token vencido), apaga o cache do React Query: os dados eram da conta
 * que saiu e não podem aparecer para a próxima. Devolve a função que desfaz a ligação.
 */
function clearCacheOnSignOut(queryClient: QueryClient) {
  return useSessionStore.subscribe((state, previous) => {
    if (previous.accessToken && !state.accessToken) {
      queryClient.clear();
    }
  });
}

export { clearCacheOnSignOut };
