import { Link, useParams } from 'react-router';
import BackLink from '@/components/BackLink';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import MyReview from '@/components/MyReview';
import ErrorState from '@/components/ErrorState';
import PlaceHeader, { PlaceHeaderSkeleton } from '@/components/PlaceHeader';
import ReviewList from '@/components/ReviewList';
import { DESTINATION_CATEGORY_LABEL } from '@/constants/categories';
import { ROUTES } from '@/constants/routes';
import DestinationSpots from '@/pages/DestinationDetail/components/DestinationSpots';
import { ApiError } from '@/services/api';
import { useDestinationDetails } from '@/services/destinations/queries';
import { joinMeta } from '@/utils/format';
import { pageTitle } from '@/utils/pageTitle';

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

interface DestinationContentProps {
  destinationId: string;
}

function DestinationContent({ destinationId }: DestinationContentProps) {
  const query = useDestinationDetails(destinationId);

  if (query.isPending) {
    return <PlaceHeaderSkeleton />;
  }

  if (query.isError) {
    return isNotFound(query.error) ? (
      <EmptyState
        message="Não encontramos esse destino. Ele pode ter sido removido."
        action={
          <Link to={ROUTES.home} className={buttonClasses('soft')}>
            Ver destinos
          </Link>
        }
      />
    ) : (
      <ErrorState error={query.error} onRetry={() => query.refetch()} retrying={query.isFetching} />
    );
  }

  const destination = query.data;

  return (
    <>
      <title>{pageTitle(destination.name)}</title>
      <PlaceHeader
        name={destination.name}
        photoUrl={destination.photoUrl}
        meta={joinMeta(
          destination.category ? DESTINATION_CATEGORY_LABEL[destination.category] : null,
          destination.country
        )}
        averageRating={destination.averageRating}
        reviewCount={destination.reviewCount}
        description={destination.description}
      />
      <DestinationSpots destination={destination} />
      <section aria-labelledby="sua-avaliacao" className="flex max-w-[44rem] flex-col gap-sm">
        <h2 id="sua-avaliacao" className="m-0 type-headline-md">
          Sua avaliação
        </h2>
        <MyReview target="destination" placeId={destination.id} placeName={destination.name} />
      </section>
      <section aria-labelledby="avaliacoes" className="flex max-w-[44rem] flex-col gap-sm">
        <h2 id="avaliacoes" className="m-0 type-headline-md">
          Avaliações recentes
        </h2>
        <ReviewList reviews={destination.latestReviews} />
      </section>
    </>
  );
}

/** Página do destino (pública): foto, fatos, nota, os pontos turísticos e as avaliações. */
function DestinationDetail() {
  const { destinationId = '' } = useParams();

  return (
    <Container className="flex flex-col gap-2xl pt-md pb-3xl">
      <title>{pageTitle('Destino')}</title>
      <div className="-mb-xl">
        <BackLink fallback={ROUTES.home} label="Voltar" />
      </div>
      <DestinationContent key={destinationId} destinationId={destinationId} />
    </Container>
  );
}

export default DestinationDetail;
