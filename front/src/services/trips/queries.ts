import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTrip,
  deleteTrip,
  getInviteCode,
  getTrip,
  joinTrip,
  listTrips,
  regenerateInviteCode,
  updateTrip,
} from '@/services/trips';
import type { EditTripBody, TripStatus } from '@/services/trips/types';

const TRIPS_PAGE_SIZE = 20;

const tripKeys = {
  all: ['trips'] as const,
  list: (status: TripStatus | undefined) => [...tripKeys.all, 'list', { status }] as const,
  detail: (tripId: string) => [...tripKeys.all, 'detail', tripId] as const,
  inviteCode: (tripId: string) => [...tripKeys.all, 'invite-code', tripId] as const,
};

/** Viagens em páginas de 20, com "Mostrar mais". `status` filtra; sem ele, vêm todas. */
function useTrips(status?: TripStatus) {
  return useInfiniteQuery({
    queryKey: tripKeys.list(status),
    queryFn: ({ pageParam, signal }) =>
      listTrips({ status, page: pageParam, limit: TRIPS_PAGE_SIZE }, signal),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.hasNext ? meta.page + 1 : undefined),
    select: ({ pages }) => ({
      trips: pages.flatMap((page) => page.data),
      total: pages[0]?.meta.total ?? 0,
    }),
  });
}

/** Uma viagem, com o papel de quem está logado. 404 se ela não existe ou a pessoa não participa. */
function useTrip(tripId: string) {
  return useQuery({
    queryKey: tripKeys.detail(tripId),
    queryFn: ({ signal }) => getTrip(tripId, signal),
  });
}

/** Cria a viagem e atualiza as listas. */
function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTrip,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  });
}

/** Código de convite. Só busca quando `enabled` (o diálogo de convite aberto, pelo dono). */
function useInviteCode(tripId: string, enabled: boolean) {
  return useQuery({
    queryKey: tripKeys.inviteCode(tripId),
    queryFn: ({ signal }) => getInviteCode(tripId, signal),
    enabled,
  });
}

function useRegenerateInviteCode(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => regenerateInviteCode(tripId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.inviteCode(tripId) }),
  });
}

/** Edita a viagem e atualiza a página e as listas. */
function useUpdateTrip(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: EditTripBody) => updateTrip(tripId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  });
}

/** Apaga a viagem. Quem chamou leva a pessoa para fora da página antes das listas recarregarem. */
function useDeleteTrip(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteTrip(tripId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: tripKeys.detail(tripId) });
      return queryClient.invalidateQueries({ queryKey: tripKeys.all });
    },
  });
}

/** Entra pelo código e atualiza as listas de viagens. */
function useJoinTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: joinTrip,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripKeys.all }),
  });
}

export {
  TRIPS_PAGE_SIZE,
  tripKeys,
  useCreateTrip,
  useDeleteTrip,
  useInviteCode,
  useJoinTrip,
  useRegenerateInviteCode,
  useTrip,
  useTrips,
  useUpdateTrip,
};
