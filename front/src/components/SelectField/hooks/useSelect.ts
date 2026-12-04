import { useCallback, useState, type KeyboardEvent } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface UseSelectOptions {
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
}

/** Próxima opção (depois de `from`, dando a volta) cujo rótulo começa com a letra digitada. */
function findByInitial(options: readonly SelectOption[], key: string, from: number) {
  const initial = key.toLocaleLowerCase('pt-BR');
  const ordered = [...options.slice(from + 1), ...options.slice(0, from + 1)];
  const match = ordered.find((option) =>
    option.label.toLocaleLowerCase('pt-BR').startsWith(initial)
  );
  return match ? options.indexOf(match) : -1;
}

/**
 * Teclado e estado da lista de opções, no padrão "select-only combobox" da WAI-ARIA: o foco fica
 * no campo e a opção ativa é indicada por `aria-activedescendant`.
 */
function useSelect({ options, value, onChange }: UseSelectOptions) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const lastIndex = options.length - 1;

  const close = useCallback(() => setOpen(false), []);

  function openList() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function toggle() {
    if (open) {
      close();
      return;
    }

    openList();
  }

  function choose(index: number) {
    const option = options[index];

    if (option) {
      onChange(option.value);
    }

    close();
  }

  function move(delta: number) {
    setActiveIndex((index) => Math.min(lastIndex, Math.max(0, index + delta)));
  }

  /** Letra digitada: com a lista aberta, marca a opção; fechada, já escolhe (como o select nativo). */
  function jumpTo(key: string) {
    const index = findByInitial(options, key, open ? activeIndex : selectedIndex);

    if (index === -1) {
      return;
    }

    if (open) {
      setActiveIndex(index);
      return;
    }

    onChange(options[index]?.value ?? value);
  }

  const openKeys: Record<string, () => void> = {
    ArrowDown: () => move(1),
    ArrowUp: () => move(-1),
    Home: () => setActiveIndex(0),
    End: () => setActiveIndex(lastIndex),
    Enter: () => choose(activeIndex),
    ' ': () => choose(activeIndex),
  };

  const closedKeys: Record<string, () => void> = {
    ArrowDown: openList,
    ArrowUp: openList,
    Enter: openList,
    ' ': openList,
  };

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Tab') {
      close();
      return;
    }

    const isLetter = event.key.length === 1 && event.key !== ' ';
    const action =
      (open ? openKeys : closedKeys)[event.key] ?? (isLetter ? () => jumpTo(event.key) : null);

    if (action) {
      event.preventDefault();
      action();
    }
  }

  return { open, close, toggle, choose, activeIndex, setActiveIndex, onKeyDown };
}

export { useSelect };
export type { SelectOption };
