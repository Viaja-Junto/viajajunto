import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { useNavigate } from 'react-router';
import { searchPath } from '@/utils/search';

/** Campo em que a pessoa está digitando: aí o "/" é só uma barra. */
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

/**
 * Busca da barra do topo: a lupa (ou "/") abre o campo com o foco; Enter leva para a tela de
 * busca com o termo (vazio, só abre a tela); Esc ou sair do campo vazio fecha.
 */
interface TopBarSearchRefs {
  inputRef: RefObject<HTMLInputElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
}

function useTopBarSearch({ inputRef, buttonRef }: TopBarSearchRefs) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  // A lupa só volta a existir depois de fechar: o foco vai para ela no efeito, não no clique.
  const returnFocus = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !isTyping(event.target)) {
        event.preventDefault();
        setOpen(true);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      return;
    }

    if (returnFocus.current) {
      returnFocus.current = false;
      buttonRef.current?.focus();
    }
  }, [open, inputRef, buttonRef]);

  function close({ returnFocus: shouldReturnFocus }: { returnFocus: boolean }) {
    setOpen(false);
    setTerm('');
    returnFocus.current = shouldReturnFocus;
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate(searchPath(term), { state: { searchFromBar: Date.now() } });
    close({ returnFocus: false });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close({ returnFocus: true });
    }
  }

  function onBlur() {
    if (term.trim() === '') {
      close({ returnFocus: false });
    }
  }

  return {
    open,
    openSearch: () => setOpen(true),
    term,
    setTerm,
    onSubmit,
    onKeyDown,
    onBlur,
  };
}

export { useTopBarSearch };
