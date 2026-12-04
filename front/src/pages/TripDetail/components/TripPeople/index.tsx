import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { listItem, staggerList } from '@/animations/presets';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import ErrorState from '@/components/ErrorState';
import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import InviteDialog from '@/pages/TripDetail/components/InviteDialog';
import MemberRoleMenu from '@/pages/TripDetail/components/MemberRoleMenu';
import RemoveMemberDialog from '@/pages/TripDetail/components/RemoveMemberDialog';
import { useTripPeople } from '@/pages/TripDetail/hooks/useTripPeople';
import type { Trip } from '@/services/trips/types';
import { PEOPLE_ROLE_LABELS } from '@/utils/tripLabels';
import type { TripPerson } from '@/utils/tripPeople';

interface TripPeopleProps {
  trip: Trip;
}

const ROW_CLASSES = 'flex min-h-11 items-center gap-sm';
const SKELETON_ROWS = 2;

function PeopleSkeleton() {
  return (
    <ul
      className="m-0 flex list-none flex-col gap-sm p-0"
      aria-busy="true"
      aria-label="Carregando pessoas"
    >
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li key={index} className={ROW_CLASSES}>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex flex-col">
            <SkeletonText typography="type-title" className="w-28" />
            <SkeletonText typography="type-body-sm" className="w-20" />
          </div>
        </li>
      ))}
    </ul>
  );
}

interface PersonRowProps {
  trip: Trip;
  person: TripPerson;
  index: number;
  onRemove: (person: TripPerson) => void;
}

function PersonRow({ trip, person, index, onRemove }: PersonRowProps) {
  // Só o dono gerencia, e só os convidados (o dono não tem papel para trocar).
  const manageable = trip.role === 'OWNER' && person.member !== null;

  return (
    <m.li
      custom={index}
      variants={listItem}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={ROW_CLASSES}
    >
      <Avatar name={person.name} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate type-title">
          {person.name}
          {person.isYou && <span className="text-on-surface-muted"> (você)</span>}
        </span>
        {!manageable && (
          <span className="text-on-surface-muted type-body-sm">
            {PEOPLE_ROLE_LABELS[person.role]}
          </span>
        )}
      </div>
      {manageable && (
        <MemberRoleMenu tripId={trip.id} person={person} onRemove={() => onRemove(person)} />
      )}
    </m.li>
  );
}

/**
 * "Quem vai" (DS): o dono e os convidados, com o papel de cada um. O dono convida pelo código e
 * troca o papel ou remove quem foi convidado.
 */
function TripPeople({ trip }: TripPeopleProps) {
  const query = useTripPeople(trip);
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<TripPerson | null>(null);
  const isOwner = trip.role === 'OWNER';

  function renderContent() {
    if (query.isPending) {
      return <PeopleSkeleton />;
    }

    if (query.isError) {
      return <ErrorState error={query.error} onRetry={query.refetch} retrying={query.isFetching} />;
    }

    return (
      <m.ul
        variants={staggerList}
        initial="hidden"
        animate="visible"
        className="m-0 flex list-none flex-col gap-sm p-0"
      >
        <AnimatePresence>
          {query.people.map((person, index) => (
            <PersonRow
              key={person.userId}
              trip={trip}
              person={person}
              index={index}
              onRemove={setRemoving}
            />
          ))}
        </AnimatePresence>
      </m.ul>
    );
  }

  return (
    <section aria-labelledby="quem-vai" className="flex flex-col gap-md">
      <div className="flex min-h-11 items-center justify-between gap-md">
        <h2 id="quem-vai" className="m-0 type-headline-md">
          Quem vai
        </h2>
        {isOwner && (
          <Button variant="soft" onClick={() => setInviting(true)}>
            <UserPlus size={18} strokeWidth={1.75} aria-hidden />
            Convidar
          </Button>
        )}
      </div>
      {renderContent()}
      {isOwner && (
        <InviteDialog
          tripId={trip.id}
          peopleIds={query.people.map((person) => person.userId)}
          open={inviting}
          onClose={() => setInviting(false)}
        />
      )}
      {isOwner && (
        <RemoveMemberDialog tripId={trip.id} person={removing} onClose={() => setRemoving(null)} />
      )}
    </section>
  );
}

export default TripPeople;
