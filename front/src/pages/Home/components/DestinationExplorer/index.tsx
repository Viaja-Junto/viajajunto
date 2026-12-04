import { useState } from 'react';
import DestinationGrid from '@/pages/Home/components/DestinationGrid';
import SectionHeader from '@/pages/Home/components/SectionHeader';
import { DESTINATION_CATEGORY_LABEL } from '@/constants/categories';
import { TOP_DESTINATIONS_LIMIT } from '@/pages/Home/constants';
import { useDestinationsByCategory, useTopDestinations } from '@/services/destinations/queries';
import { destinationCategorySchema } from '@/services/destinations/schemas';
import type { DestinationCategory } from '@/services/destinations/types';
import { cn } from '@/utils/cn';

/** "Mais bem avaliados" ou uma categoria. */
type Style = 'TOP' | DestinationCategory;

const STYLES: { value: Style; label: string }[] = [
  { value: 'TOP', label: 'Mais bem avaliados' },
  ...destinationCategorySchema.options.map((category) => ({
    value: category,
    label: DESTINATION_CATEGORY_LABEL[category],
  })),
];

const PILL_CLASSES =
  'flex h-9.5 cursor-pointer items-center rounded-full px-4 whitespace-nowrap text-on-surface-muted transition-colors duration-(--vj-duration-fast) type-label hover:text-on-surface';

function TopGrid() {
  const query = useTopDestinations({ limit: TOP_DESTINATIONS_LIMIT });

  return (
    <DestinationGrid
      data={query.data}
      isPending={query.isPending}
      error={query.error}
      isFetching={query.isFetching}
      onRetry={() => query.refetch()}
      skeletonCount={TOP_DESTINATIONS_LIMIT}
      emptyMessage="Nenhum destino avaliado ainda. Quando um grupo concluir uma viagem e avaliar o lugar, ele aparece aqui."
    />
  );
}

interface CategoryGridProps {
  category: DestinationCategory;
}

function CategoryGrid({ category }: CategoryGridProps) {
  const query = useDestinationsByCategory(category, TOP_DESTINATIONS_LIMIT);
  const label = DESTINATION_CATEGORY_LABEL[category].toLowerCase();

  return (
    <DestinationGrid
      data={query.data}
      isPending={query.isPending}
      error={query.error}
      isFetching={query.isFetching}
      onRetry={() => query.refetch()}
      skeletonCount={TOP_DESTINATIONS_LIMIT}
      emptyMessage={`Ainda não há destinos de ${label} publicados.`}
    />
  );
}

/**
 * Destinos por estilo: os mais bem avaliados ou os de uma categoria (praia, natureza…). Trocar de
 * estilo é trocar de aba: os cartões entram de novo.
 */
function DestinationExplorer() {
  const [style, setStyle] = useState<Style>('TOP');

  return (
    <section aria-labelledby="destinations-title">
      <SectionHeader
        id="destinations-title"
        title="Explore destinos"
        description="Os mais bem avaliados por quem já viajou, ou do jeito que a turma gosta."
      />
      <fieldset className="-mx-margin-mobile mb-lg min-w-0 [scrollbar-width:none] overflow-x-auto px-margin-mobile sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <legend className="sr-only">Estilo de viagem</legend>
        <div className="inline-flex gap-1 rounded-full bg-surface-sunken p-1">
          {STYLES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={style === value}
              onClick={() => setStyle(value)}
              className={cn(PILL_CLASSES, style === value && 'bg-surface-raised text-on-surface')}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      {style === 'TOP' ? <TopGrid /> : <CategoryGrid key={style} category={style} />}
    </section>
  );
}

export default DestinationExplorer;
