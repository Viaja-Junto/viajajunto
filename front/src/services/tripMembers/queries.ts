import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTripMember,
  listTripMembers,
  removeTripMember,
  updateTripMember,
} from '@/services/tripMembers';
import type { CreateTripMemberBody, MemberPermission } from '@/services/tripMembers/types';

const tripMemberKeys = {
  all: ['trip-members'] as const,
  list: (tripId: string) => [...tripMemberKeys.all, 'list', tripId] as const,
};

/** Convidados da viagem. Qualquer membro pode ver; só o dono gerencia. */
function useTripMembers(tripId: string) {
  return useQuery({
    queryKey: tripMemberKeys.list(tripId),
    queryFn: ({ signal }) => listTripMembers(tripId, signal),
    select: (page) => page.data,
  });
}

/** Adiciona alguém pelo nome (só o dono) e atualiza a lista de pessoas. */
function useAddMember(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Omit<CreateTripMemberBody, 'tripId'>) =>
      createTripMember({ ...body, tripId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripMemberKeys.list(tripId) }),
  });
}

interface UpdatePermissionVariables {
  memberId: string;
  permission: MemberPermission;
}

function useUpdateMemberPermission(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memberId, permission }: UpdatePermissionVariables) =>
      updateTripMember(memberId, { permission }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripMemberKeys.list(tripId) }),
  });
}

function useRemoveMember(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeTripMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripMemberKeys.list(tripId) }),
  });
}

export { tripMemberKeys, useAddMember, useRemoveMember, useTripMembers, useUpdateMemberPermission };
