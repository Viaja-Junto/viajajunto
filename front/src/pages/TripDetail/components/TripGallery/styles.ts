/**
 * Layout da galeria, compartilhado com o skeleton. No celular é um carrossel com rolagem lateral;
 * do tablet para cima, uma grade: com 3 fotos, a primeira ocupa as duas linhas da esquerda.
 */
const GALLERY_ROOT =
  '-mx-margin-mobile flex snap-x snap-mandatory gap-sm overflow-x-auto scroll-px-margin-mobile px-margin-mobile [scrollbar-width:none] sm:mx-0 sm:grid sm:h-85 sm:snap-none sm:overflow-hidden sm:rounded-xl sm:px-0 lg:h-110 [&::-webkit-scrollbar]:hidden';

/** Colunas e linhas da grade por quantidade de fotos. */
const GALLERY_GRID: Record<number, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-[2fr_1fr] sm:grid-rows-2',
};

const GALLERY_ITEM =
  'group relative m-0 h-65 shrink-0 snap-start overflow-hidden rounded-lg bg-surface-sunken sm:h-auto sm:rounded-none';

/** No celular, a próxima foto aparece na borda, mostrando que dá para deslizar. */
const GALLERY_ITEM_WIDTH: Record<number, string> = {
  1: 'basis-full',
  2: 'basis-[88%]',
  3: 'basis-[88%] sm:first:row-span-2',
};

export { GALLERY_GRID, GALLERY_ITEM, GALLERY_ITEM_WIDTH, GALLERY_ROOT };
