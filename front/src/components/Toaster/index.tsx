import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Check, CircleAlert } from 'lucide-react';
import { fadeRise } from '@/animations/presets';
import { useToastStore, type Toast } from '@/stores/useToastStore';

/** Quanto tempo cada toast fica na tela. */
const TOAST_MS = 4000;

interface ToastItemProps {
  toast: Toast;
}

function ToastItem({ toast }: ToastItemProps) {
  const dismiss = useToastStore((state) => state.dismiss);
  const Icon = toast.tone === 'error' ? CircleAlert : Check;

  useEffect(() => {
    const timer = setTimeout(() => dismiss(toast.id), TOAST_MS);
    return () => clearTimeout(timer);
  }, [dismiss, toast.id]);

  return (
    <m.li
      layout="position"
      variants={fadeRise}
      initial="hidden"
      animate="visible"
      exit="hidden"
      className="flex items-center gap-sm rounded-full bg-primary px-4.5 py-3 text-on-primary shadow-float type-label"
    >
      <Icon
        size={18}
        strokeWidth={1.75}
        aria-hidden
        className={toast.tone === 'error' ? 'text-secondary' : undefined}
      />
      {toast.message}
    </m.li>
  );
}

/**
 * Toasts do DS (pílula escura embaixo, no centro). Fica na camada de cima (Popover API), para
 * aparecer até sobre um diálogo aberto, e o leitor de tela lê cada um que entra.
 */
function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const ref = useRef<HTMLDivElement>(null);
  const count = toasts.length;

  // Mostrar de novo leva o toaster para cima do que abriu depois dele (ex.: um diálogo).
  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    if (element.matches(':popover-open')) {
      element.hidePopover();
    }

    if (count > 0) {
      element.showPopover();
    }
  }, [count]);

  return (
    <div
      ref={ref}
      popover="manual"
      className="inset-auto bottom-md left-1/2 m-0 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 overflow-visible border-0 bg-transparent p-0"
    >
      <ul
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- lista de toasts anunciada ao leitor de tela; <output> não aceita <ul> dentro.
        role="status"
        aria-live="polite"
        className="m-0 flex list-none flex-col items-center gap-sm p-0"
      >
        <AnimatePresence>
          {toasts.map((item) => (
            <ToastItem key={item.id} toast={item} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export default Toaster;
