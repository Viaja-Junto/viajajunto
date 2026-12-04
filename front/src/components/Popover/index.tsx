import { useRef, type ComponentProps, type ReactNode, type RefObject } from 'react';
import * as m from 'motion/react-m';
import { fade } from '@/animations/presets';
import {
  usePopoverLayer,
  type PopoverCloseReason,
} from '@/components/Popover/hooks/usePopoverLayer';
import { cn } from '@/utils/cn';

type DivProps = Omit<
  ComponentProps<'div'>,
  'popover' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
>;

interface PopoverProps extends DivProps {
  open: boolean;
  onClose: (reason: PopoverCloseReason) => void;
  /** Campo de onde o popover abre: ele fica embaixo (ou em cima, se não couber). */
  anchorRef: RefObject<HTMLElement | null>;
  /** Área que conta como "dentro" no clique fora (padrão: o campo). */
  insideRef?: RefObject<HTMLElement | null>;
  /** Pelo menos a largura do campo (ex.: lista de opções). */
  matchAnchorWidth?: boolean;
  children: ReactNode;
}

/** O que abre de um campo (lista de opções, calendário): borda fina, sem sombra, como os menus. */
function Popover({
  open,
  onClose,
  anchorRef,
  insideRef,
  matchAnchorWidth = false,
  className,
  children,
  ...props
}: PopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  usePopoverLayer({ open, onClose, anchorRef, popoverRef, insideRef, matchAnchorWidth });

  if (!open) {
    return null;
  }

  return (
    <m.div
      ref={popoverRef}
      popover="manual"
      variants={fade}
      initial="hidden"
      animate="visible"
      className={cn(
        'fixed inset-auto m-0 overflow-y-auto rounded-md bg-surface-raised p-xs text-on-surface ring-1 ring-outline',
        className
      )}
      {...props}
    >
      {children}
    </m.div>
  );
}

export default Popover;
export type { PopoverCloseReason };
