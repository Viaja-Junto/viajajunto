import { useCurrentUser } from '@/services/auth/queries';
import { useTripMembers } from '@/services/tripMembers/queries';
import type { Trip } from '@/services/trips/types';
import { useUsers } from '@/services/users/queries';
import { buildTripPeople } from '@/utils/tripPeople';

/**
 * Quem vai na viagem. A lista de membros não traz o dono nem os nomes, então busca cada conta
 * (fica no cache) e junta tudo.
 */
function useTripPeople(trip: Trip) {
  const members = useTripMembers(trip.id);
  const memberList = members.data ?? [];
  const users = useUsers([trip.createdBy, ...memberList.map((member) => member.userId)]);
  const me = useCurrentUser().data;
  const error = members.error ?? users.error;

  return {
    people: buildTripPeople({ trip, members: memberList, users: users.byId, myId: me?.id }),
    /** Total de pessoas, contando o dono. Já sai certo antes dos nomes chegarem. */
    count: memberList.length + 1,
    isPending: members.isPending || users.isPending,
    isError: error !== null,
    error,
    isFetching: members.isFetching || users.isFetching,
    refetch: () => {
      void members.refetch();
      void users.refetch();
    },
  };
}

export { useTripPeople };
