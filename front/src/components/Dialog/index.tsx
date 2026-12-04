import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise } from '@/animations/presets';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Só é montado com o diálogo aberto: ao reabrir, o formulário começa do zero. */
  children: ReactNode;
}

/**
 * Diálogo do DS sobre o `<dialog>` nativo: o navegador prende o foco dentro, fecha no Esc e
 * escurece o fundo. Também fecha no botão "Fechar" e no clique no fundo.
 */
function Dialog({ open, onClose, title, description, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;

    if (open && !dialog?.open) {
      dialog?.showModal();
    }

    if (!open && dialog?.open) {
      dialog.close();
    }
  }, [open]);

  // Clique no fundo escurecido fecha. Só conta se o clique começou e terminou no fundo (arrastar
  // para selecionar texto e soltar fora não fecha) e se não havia lista ou calendário aberto:
  // nesse caso, o clique fora fecha só eles.
  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return undefined;
    }

    // Constante já sem `null`, para as funções abaixo.
    const dialog: HTMLDialogElement = element;
    let pressedOnBackdrop = false;

    function handlePointerDown(event: PointerEvent) {
      pressedOnBackdrop = event.target === dialog && dialog.querySelector('[popover]') === null;
    }

    function handleClick(event: MouseEvent) {
      if (pressedOnBackdrop && event.target === dialog) {
        onClose();
      }

      pressedOnBackdrop = false;
    }

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('click', handleClick);

    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('click', handleClick);
    };
  }, [onClose]);

  return (
    <m.dialog
      ref={ref}
      variants={fadeRise}
      initial="hidden"
      animate={open ? 'visible' : 'hidden'}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-[28rem] rounded-xl bg-surface-raised p-0 text-on-surface shadow-float backdrop:bg-primary/40 backdrop:backdrop-blur-sm"
    >
      {/* A animação fica no <dialog>: subir o conteúdo por dentro dele criava rolagem interna. */}
      {open && (
        <div className="flex flex-col gap-lg p-lg sm:p-7">
          <header className="flex items-start justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <h2 id={titleId} className="m-0 type-headline-md">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="m-0 text-on-surface-muted type-body">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Fechar"
              onClick={onClose}
              className="-mt-1 -mr-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-muted hover:bg-surface-sunken hover:text-on-surface"
            >
              <X size={20} strokeWidth={1.75} aria-hidden />
            </button>
          </header>
          {children}
        </div>
      )}
    </m.dialog>
  );
}

export default Dialog;
