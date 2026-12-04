/** Layout do cartão de destino, compartilhado com o DestinationCardSkeleton para os dois terem a mesma forma. */
const DESTINATION_CARD_CLASSES = {
  root: 'group relative flex flex-col gap-3',
  photo: 'relative m-0 aspect-[4/3] overflow-hidden rounded-lg',
  caption: 'absolute top-3.5 left-3.5 rounded-full px-3 py-1.5 type-label-sm',
  footer: 'flex items-start justify-between gap-md',
};

export { DESTINATION_CARD_CLASSES };
