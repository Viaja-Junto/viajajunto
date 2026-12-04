/** Layout do cartão de viagem, compartilhado com o TripCardSkeleton. */
const TRIP_CARD_CLASSES = {
  root: 'group relative flex flex-col gap-3',
  cover:
    'relative m-0 aspect-[4/3] transition-transform duration-(--vj-duration) ease-vj group-hover:-translate-y-0.5 motion-reduce:transition-none',
  pill: 'absolute top-3.5 left-3.5 z-10',
  footer: 'flex min-w-0 flex-col gap-0.5',
  title: 'm-0 truncate type-title',
  meta: 'm-0 truncate text-on-surface-muted type-body-sm',
};

export { TRIP_CARD_CLASSES };
