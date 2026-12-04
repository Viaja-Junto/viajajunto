import type { CurrentUser } from '@/services/auth/types';
import type { TripMember } from '@/services/tripMembers/types';
import type { Trip, TripRole } from '@/services/trips/types';

/** Pessoa na lista "Quem vai": o dono primeiro, depois os convidados na ordem da API. */
interface TripPerson {
  userId: string;
  name: string;
  role: TripRole;
  /** Linha de membro (para mudar o papel ou remover). O dono não tem. */
  member: TripMember | null;
  isYou: boolean;
}

interface BuildTripPeopleInput {
  trip: Trip;
  members: TripMember[];
  users: Map<string, CurrentUser>;
  /** Id de quem está logado, para marcar "(você)". */
  myId: string | undefined;
}

/** Junta o dono (`createdBy`) e os convidados com os nomes. Quem ainda não tem nome fica de fora. */
function buildTripPeople({ trip, members, users, myId }: BuildTripPeopleInput) {
  const entries: { userId: string; role: TripRole; member: TripMember | null }[] = [
    { userId: trip.createdBy, role: 'OWNER', member: null },
    ...members.map((member) => ({ userId: member.userId, role: member.permission, member })),
  ];

  return entries.flatMap((entry): TripPerson[] => {
    const user = users.get(entry.userId);
    return user ? [{ ...entry, name: user.name, isYou: entry.userId === myId }] : [];
  });
}

export { buildTripPeople };
export type { TripPerson };
