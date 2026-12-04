import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

/** Espera a pessoa parar de digitar antes de buscar. */
const SEARCH_DEBOUNCE_MS = 250;

/** O que o campo precisa da busca (uma query do React Query). */
interface SearchResult<Item> {
  data: Item[] | undefined;
  isFetching: boolean;
  isError: boolean;
}

interface UseSearchComboboxOptions<Item> {
  value: Item | null;
  onChange: (item: Item | null) => void;
  /** Hook de busca pelo termo (já com o atraso). Recebe '' quando há algo escolhido. */
  useSearch: (term: string) => SearchResult<Item>;
  /** O que o campo mostra depois da escolha. */
  labelOf: (item: Item) => string;
  /** Letras mínimas para buscar. */
  minLength: number;
  /** Resultado que não deve aparecer (ex.: quem já está na viagem). */
  hide?: (item: Item) => boolean;
}

/**
 * Busca enquanto digita, no padrão "combobox com lista" da WAI-ARIA: o foco fica no campo, as
 * setas marcam o resultado e o Enter escolhe. Digitar de novo desfaz a escolha.
 */
function useSearchCombobox<Item>({
  value,
  onChange,
  useSearch,
  labelOf,
  minLength,
  hide,
}: UseSearchComboboxOptions<Item>) {
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedTerm = useDebouncedValue(term, SEARCH_DEBOUNCE_MS);
  const search = useSearch(value ? '' : debouncedTerm);
  const results = (search.data ?? []).filter((item) => !hide?.(item));
  const typedEnough = term.trim().length >= minLength;
  const searching = term !== debouncedTerm || search.isFetching;

  function openList() {
    setOpen(true);
  }

  function close() {
    setOpen(false);
  }

  function choose(index: number) {
    const item = results[index];

    if (item !== undefined) {
      onChange(item);
      setTerm('');
      close();
    }
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (value) {
      onChange(null);
    }

    setTerm(event.target.value);
    setActiveIndex(0);
    setOpen(true);
  }

  function move(delta: number) {
    setOpen(true);
    setActiveIndex((index) => Math.min(results.length - 1, Math.max(0, index + delta)));
  }

  const keys: Record<string, () => void> = {
    ArrowDown: () => move(1),
    ArrowUp: () => move(-1),
    Enter: () => choose(activeIndex),
  };

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const action = keys[event.key];
    const listShown = open && results.length > 0;

    // Enter com a lista aberta escolhe o resultado; sem ela, segue (envia o formulário).
    if (action && (listShown || event.key !== 'Enter')) {
      event.preventDefault();
      action();
    }
  }

  return {
    inputValue: value ? labelOf(value) : term,
    term,
    open: open && !value && typedEnough,
    results,
    searching,
    failed: search.isError,
    activeIndex,
    setActiveIndex,
    choose,
    close,
    openList,
    onInputChange,
    onKeyDown,
  };
}

export { useSearchCombobox };
export type { SearchResult };
