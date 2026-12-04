import { useEffect, useLayoutEffect, type RefObject } from 'react';
import { getPopoverPosition } from '@/utils/popoverPosition';

type PopoverCloseReason = 'escape' | 'outside';

interface PopoverLayerOptions {
  open: boolean;
  onClose: (reason: PopoverCloseReason) => void;
  anchorRef: RefObject<HTMLElement | null>;
  popoverRef: RefObject<HTMLElement | null>;
  /** Área que conta como "dentro" no clique (padrão: o campo). */
  insideRef?: RefObject<HTMLElement | null>;
  matchAnchorWidth: boolean;
}

function placePopover(popover: HTMLElement, anchor: HTMLElement, matchAnchorWidth: boolean) {
  const rect = anchor.getBoundingClientRect();

  if (matchAnchorWidth) {
    popover.style.minWidth = `${rect.width}px`;
  }

  // Mede a altura natural antes de decidir o lado.
  popover.style.maxHeight = '';
  const { top, left, maxHeight } = getPopoverPosition({
    anchor: rect,
    popover: { width: popover.offsetWidth, height: popover.offsetHeight },
    // Largura útil (sem a barra de rolagem), para não encostar nela.
    viewport: { width: document.documentElement.clientWidth, height: window.innerHeight },
  });
  popover.style.top = `${top}px`;
  popover.style.left = `${left}px`;
  popover.style.maxHeight = maxHeight === null ? '' : `${maxHeight}px`;
}

/**
 * Mostra o popover na camada de cima do navegador (acima até de um `<dialog>` modal, sem ser
 * cortado pela rolagem dele), preso ao campo. Fecha no Esc e no clique fora.
 */
function usePopoverLayer({
  open,
  onClose,
  anchorRef,
  popoverRef,
  insideRef = anchorRef,
  matchAnchorWidth,
}: PopoverLayerOptions) {
  useLayoutEffect(() => {
    const popover = popoverRef.current;
    const anchor = anchorRef.current;

    if (!open || !popover || !anchor) {
      return undefined;
    }

    function place() {
      if (popover && anchor) {
        placePopover(popover, anchor, matchAnchorWidth);
      }
    }

    popover.showPopover();
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);

    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      popover.hidePopover();
    };
  }, [open, anchorRef, popoverRef, matchAnchorWidth]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target instanceof Node ? event.target : null;
      const inside =
        popoverRef.current?.contains(target) === true || insideRef.current?.contains(target);

      if (!inside) {
        onClose('outside');
      }
    }

    // Na captura e com preventDefault: o Esc fecha só o popover, não o diálogo em volta.
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose('escape');
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, onClose, insideRef, popoverRef]);
}

export { usePopoverLayer };
export type { PopoverCloseReason };
