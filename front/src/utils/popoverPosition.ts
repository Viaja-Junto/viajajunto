/** Distância entre o campo e o que abre dele, e margem mínima até a borda da tela (px). */
const POPOVER_GAP = 6;
const VIEWPORT_MARGIN = 8;

interface Rect {
  top: number;
  bottom: number;
  left: number;
}

interface Size {
  width: number;
  height: number;
}

interface PopoverPositionInput {
  anchor: Rect;
  popover: Size;
  viewport: Size;
}

interface PopoverPosition {
  top: number;
  left: number;
  /** Altura máxima quando não cabe inteiro em nenhum lado (rola por dentro). */
  maxHeight: number | null;
}

/**
 * Onde abrir um popover preso a um campo: embaixo, alinhado à esquerda. Se não couber embaixo e
 * couber em cima, abre em cima. Se não couber em nenhum, usa o lado com mais espaço e rola por
 * dentro. Nunca passa da borda da tela.
 */
function getPopoverPosition({ anchor, popover, viewport }: PopoverPositionInput): PopoverPosition {
  const below = anchor.bottom + POPOVER_GAP;
  const spaceBelow = viewport.height - VIEWPORT_MARGIN - below;
  const spaceAbove = anchor.top - POPOVER_GAP - VIEWPORT_MARGIN;
  const maxLeft = viewport.width - popover.width - VIEWPORT_MARGIN;
  const left = Math.max(VIEWPORT_MARGIN, Math.min(anchor.left, maxLeft));

  if (popover.height <= spaceBelow) {
    return { top: below, left, maxHeight: null };
  }

  if (popover.height <= spaceAbove) {
    return { top: anchor.top - POPOVER_GAP - popover.height, left, maxHeight: null };
  }

  if (spaceBelow >= spaceAbove) {
    return { top: below, left, maxHeight: spaceBelow };
  }

  return { top: VIEWPORT_MARGIN, left, maxHeight: spaceAbove };
}

export { getPopoverPosition };
