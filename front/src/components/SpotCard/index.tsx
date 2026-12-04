import { Link } from 'react-router';
import PlacePhoto from '@/components/PlacePhoto';
import Rating from '@/components/Rating';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { spotPath } from '@/constants/routes';
import { SPOT_CARD_CLASSES } from '@/components/SpotCard/styles';
import type { TouristSpot } from '@/services/touristSpots/types';
import { cn } from '@/utils/cn';
import { joinMeta } from '@/utils/format';

interface SpotCardProps {
  spot: TouristSpot;
}

function SpotCard({ spot }: SpotCardProps) {
  const { name, category, city, state, photoUrl, averageRating, reviewCount } = spot;

  return (
    <article
      className={cn(
        SPOT_CARD_CLASSES.root,
        'transition-shadow duration-(--vj-duration) ease-vj hover:shadow-hover'
      )}
    >
      <PlacePhoto src={photoUrl} alt={`Foto de ${name}`} className={SPOT_CARD_CLASSES.photo} />
      <div className={SPOT_CARD_CLASSES.content}>
        <h3 className="m-0 truncate type-title">
          {/* O link cobre o cartão inteiro. */}
          <Link
            to={spotPath(spot.id)}
            draggable={false}
            className="text-inherit no-underline after:absolute after:inset-0 hover:underline"
          >
            {name}
          </Link>
        </h3>
        <p className="m-0 truncate text-on-surface-muted type-body-sm">
          {joinMeta(SPOT_CATEGORY_LABEL[category], city, state)}
        </p>
        <Rating value={averageRating} reviewCount={reviewCount} />
      </div>
    </article>
  );
}

export default SpotCard;
