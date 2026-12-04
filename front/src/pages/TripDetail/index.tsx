import { useRef } from 'react';
import { Link, useParams } from 'react-router';
import * as m from 'motion/react-m';
import { fade } from '@/animations/presets';
import BackLink from '@/components/BackLink';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { ROUTES } from '@/constants/routes';
import Itinerary, { ItineraryLoading } from '@/pages/TripDetail/components/Itinerary';
import TripHeader from '@/pages/TripDetail/components/TripHeader';
import TripHero from '@/pages/TripDetail/components/TripHero';
import TripHeaderSkeleton from '@/pages/TripDetail/components/TripHeaderSkeleton';
import BudgetSnapshot from '@/pages/TripDetail/components/BudgetSnapshot';
import BudgetTab from '@/pages/TripDetail/components/BudgetTab';
import ExpensesTab from '@/pages/TripDetail/components/ExpensesTab';
import TripPeople from '@/pages/TripDetail/components/TripPeople';
import TripTabs from '@/pages/TripDetail/components/TripTabs';
import { ApiError } from '@/services/api';
import { useScrollToTabs } from '@/pages/TripDetail/hooks/useScrollToTabs';
import { useTripTab, type TripTab } from '@/pages/TripDetail/hooks/useTripTab';
import { useTrip } from '@/services/trips/queries';
import type { Trip } from '@/services/trips/types';
import { canEditTrip } from '@/utils/tripPermissions';
import { pageTitle } from '@/utils/pageTitle';

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

interface TripDetailContentProps {
  tripId: string;
}

interface TabContentProps {
  trip: Trip;
  tab: TripTab;
}

/** O que cada aba mostra na coluna principal. */
function TabContent({ trip, tab }: TabContentProps) {
  if (tab === 'despesas') {
    return <ExpensesTab trip={trip} />;
  }

  if (tab === 'orcamento') {
    return <BudgetTab trip={trip} />;
  }

  return tab === 'pessoas' ? <TripPeople trip={trip} /> : <Itinerary trip={trip} />;
}

/** Lateral (DS): o orçamento e quem vai. A aba que já mostra uma delas não repete aqui. */
function TripSidebar({ trip, tab }: TabContentProps) {
  return (
    <aside className="flex flex-col gap-xl lg:sticky lg:top-37">
      {tab !== 'orcamento' && <BudgetSnapshot tripId={trip.id} canEdit={canEditTrip(trip.role)} />}
      {tab !== 'pessoas' && <TripPeople trip={trip} />}
    </aside>
  );
}

function TripDetailContent({ tripId }: TripDetailContentProps) {
  const trip = useTrip(tripId);
  const tab = useTripTab();
  const sectionsRef = useRef<HTMLDivElement>(null);
  useScrollToTabs(trip.isSuccess, sectionsRef);

  if (trip.isError) {
    // 404: a viagem não existe, foi apagada ou a pessoa não participa dela.
    return isNotFound(trip.error) ? (
      <EmptyState
        message="Não encontramos essa viagem. Ela pode ter sido apagada, ou você não faz mais parte dela."
        action={
          <Link to={ROUTES.trips} className={buttonClasses('soft')}>
            Ver suas viagens
          </Link>
        }
      />
    ) : (
      <ErrorState error={trip.error} onRetry={() => trip.refetch()} retrying={trip.isFetching} />
    );
  }

  return (
    <>
      {trip.isPending ? (
        <TripHeaderSkeleton />
      ) : (
        <m.div variants={fade} initial="hidden" animate="visible">
          <title>{pageTitle(trip.data.name)}</title>
          <TripHeader trip={trip.data} />
        </m.div>
      )}
      {/* O roteiro é buscado junto com a viagem: a galeria não espera por ela. */}
      <TripHero tripId={tripId} />
      {/* A margem de cima deixa as abas abaixo da barra fixa do topo ao rolar até aqui. */}
      <div ref={sectionsRef} className="flex scroll-mt-17 flex-col">
        <TripTabs active={tab} />
        {/* Conteúdo e lateral (DS): o roteiro e "Quem vai", que desce para baixo no celular. */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-2xl lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:gap-xl">
          {trip.isPending ? <ItineraryLoading /> : <TabContent trip={trip.data} tab={tab} />}
          {!trip.isPending && <TripSidebar trip={trip.data} tab={tab} />}
        </div>
      </div>
    </>
  );
}

/** Página da viagem (DS): voltar, nome e fatos, galeria com a jornada, abas e o roteiro. */
function TripDetail() {
  const { tripId = '' } = useParams();

  return (
    <Container className="flex flex-col gap-xl pt-md pb-3xl">
      <title>{pageTitle('Viagem')}</title>
      <BackLink fallback={ROUTES.trips} label="Voltar" />
      <TripDetailContent key={tripId} tripId={tripId} />
    </Container>
  );
}

export default TripDetail;
