import { describe, expect, it } from 'vitest';
import { buildCurrentUser, buildTrip, buildTripMember } from '@/test/fixtures';
import { buildTripPeople } from '@/utils/tripPeople';

const USERS = new Map(
  [
    buildCurrentUser({ id: 'dono', name: 'Viajante' }),
    buildCurrentUser({ id: 'ana', name: 'Ana Souza' }),
    buildCurrentUser({ id: 'bruno', name: 'Bruno Lima' }),
  ].map((user) => [user.id, user])
);

describe('buildTripPeople', () => {
  it('põe o dono primeiro, depois os convidados com o papel, e marca quem está logado', () => {
    const editor = buildTripMember({ id: 'm1', userId: 'ana', permission: 'EDITOR' });
    const viewer = buildTripMember({ id: 'm2', userId: 'bruno', permission: 'VIEWER' });

    const people = buildTripPeople({
      trip: buildTrip({ createdBy: 'dono' }),
      members: [editor, viewer],
      users: USERS,
      myId: 'ana',
    });

    expect(people).toEqual([
      { userId: 'dono', name: 'Viajante', role: 'OWNER', member: null, isYou: false },
      { userId: 'ana', name: 'Ana Souza', role: 'EDITOR', member: editor, isYou: true },
      { userId: 'bruno', name: 'Bruno Lima', role: 'VIEWER', member: viewer, isYou: false },
    ]);
  });

  it('deixa de fora quem ainda não tem nome', () => {
    const people = buildTripPeople({
      trip: buildTrip({ createdBy: 'dono' }),
      members: [buildTripMember({ userId: 'carregando' })],
      users: USERS,
      myId: undefined,
    });

    expect(people.map((person) => person.userId)).toEqual(['dono']);
  });
});
