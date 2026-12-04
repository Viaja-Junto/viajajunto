import { Link } from 'react-router';
import PlacePhoto from '@/components/PlacePhoto';
import Rating from '@/components/Rating';
import { DESTINATION_CATEGORY_LABEL } from '@/constants/categories';
import { destinationPath } from '@/constants/routes';
import { DESTINATION_CARD_CLASSES } from '@/components/DestinationCard/styles';
import type { Destination } from '@/services/destinations/types';
import { cn } from '@/utils/cn';

interface DestinationCardProps {
  destination: Destination;
}

function DestinationCard({ destination }: DestinationCardProps) {
  const { name, country, category, photoUrl, averageRating, reviewCount } = destination;

  return (
    <article className={DESTINATION_CARD_CLASSES.root}>
      <figure className={DESTINATION_CARD_CLASSES.photo}>
        <PlacePhoto
          src={photoUrl}
          alt={`Foto de ${name}`}
          className="size-full transition-transform duration-700 ease-vj group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {category && (
          <figcaption
            className={cn(
              DESTINATION_CARD_CLASSES.caption,
              'bg-primary/65 text-on-primary backdrop-blur-md'
            )}
          >
            {DESTINATION_CATEGORY_LABEL[category]}
          </figcaption>
        )}
      </figure>
      <div className={DESTINATION_CARD_CLASSES.footer}>
        <div className="min-w-0">
          <h3 className="m-0 truncate type-title">
            <Link
              to={destinationPath(destination.id)}
              draggable={false}
              className="text-inherit no-underline after:absolute after:inset-0 hover:underline"
            >
              {name}
            </Link>
          </h3>
          <p className="m-0 text-on-surface-muted type-body-sm">{country}</p>
        </div>
        <Rating value={averageRating} reviewCount={reviewCount} className="shrink-0" />
      </div>
    </article>
  );
}

export default DestinationCard;
