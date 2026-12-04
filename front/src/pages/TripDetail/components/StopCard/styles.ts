/** Layout do cartão da parada, compartilhado com o StopCardSkeleton. */
const STOP_CARD_CLASSES = {
  root: 'flex min-w-0 flex-1 flex-col gap-md rounded-lg bg-surface-raised p-md',
  head: 'flex items-start gap-md',
  photo: 'size-16 shrink-0 rounded-md sm:size-22',
  content: 'flex min-w-0 flex-1 flex-col gap-0.5',
  label: 'm-0 text-secondary-strong type-label-sm',
  name: 'm-0 truncate type-headline-md',
  meta: 'm-0 text-on-surface-muted type-body-sm',
};

export { STOP_CARD_CLASSES };
