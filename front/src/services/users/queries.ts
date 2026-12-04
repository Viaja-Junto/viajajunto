import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '@/services/auth/queries';
import type { CurrentUser } from '@/services/auth/types';
import {
  deleteUser,
  getUser,
  getVisitedCountries,
  searchUsers,
  updateUser,
} from '@/services/users';
import type { UpdateUserBody } from '@/services/users/types';
import { useSessionStore } from '@/stores/useSessionStore';

const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
  visitedCountries: () => [...userKeys.all, 'visited-countries'] as const,
  search: (q: string) => [...userKeys.all, 'search', q] as const,
};

/** Letras mínimas para buscar pessoas, e quantas mostrar. */
const USER_SEARCH_MIN = 2;
const USER_SEARCH_LIMIT = 8;

/** Busca pessoas pelo nome ou e-mail. Só busca a partir de `USER_SEARCH_MIN` letras. */
function useUserSearch(term: string) {
  const q = term.trim();

  return useQuery({
    queryKey: userKeys.search(q),
    queryFn: ({ signal }) => searchUsers(q, USER_SEARCH_LIMIT, signal),
    enabled: q.length >= USER_SEARCH_MIN,
    select: (page) => page.data,
  });
}

/** Várias contas pelo id (os membros só trazem o `userId`), num mapa por id. */
function useUsers(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: userKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => getUser(id, signal),
    })),
    combine: (results) => ({
      byId: new Map<string, CurrentUser>(
        results.flatMap((result) => (result.data ? [[result.data.id, result.data] as const] : []))
      ),
      isPending: results.some((result) => result.isPending),
      isFetching: results.some((result) => result.isFetching),
      error: results.find((result) => result.error)?.error ?? null,
      refetch: () => Promise.all(results.map((result) => result.refetch())),
    }),
  });
}

function useVisitedCountries() {
  return useQuery({
    queryKey: userKeys.visitedCountries(),
    queryFn: ({ signal }) => getVisitedCountries(signal),
  });
}

/** Muda nome ou e-mail e atualiza a conta no topo e nas listas de pessoas. */
function useUpdateProfile(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: UpdateUserBody) => updateUser(userId, body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: authKeys.all }),
        queryClient.invalidateQueries({ queryKey: userKeys.all }),
      ]),
  });
}

/** Apaga a conta e encerra a sessão (o cache é apagado junto). */
function useDeleteAccount(userId: string) {
  return useMutation({
    mutationFn: () => deleteUser(userId),
    onSuccess: () => useSessionStore.getState().signOut(),
  });
}

export {
  useDeleteAccount,
  USER_SEARCH_MIN,
  userKeys,
  useUpdateProfile,
  useUsers,
  useUserSearch,
  useVisitedCountries,
};
