import { useState, type FocusEvent, type RefObject } from 'react';
import { previewRange, selectRangeDay, type DateRange, type RangeField } from '@/utils/dateRange';

interface UseDateRangeOptions {
  value: DateRange;
  onChange: (value: DateRange) => void;
  onBlur?: () => void;
  /** Os dois campos juntos: o calendário abre embaixo deles, e clicar neles não o fecha. */
  anchorRef: RefObject<HTMLElement | null>;
  /** Campo de cada ponta, para devolver o foco ao fechar. */
  triggerRefs: Record<RangeField, RefObject<HTMLButtonElement | null>>;
}

/** Abre o calendário numa das pontas, aplica a escolha e devolve o foco ao campo certo. */
function useDateRange({ value, onChange, onBlur, anchorRef, triggerRefs }: UseDateRangeOptions) {
  const [active, setActive] = useState<RangeField | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // O calendário fica preso ao campo que o abriu, mesmo quando segue da ida para a volta.
  const [anchorField, setAnchorField] = useState<RangeField>('start');

  function close(returnFocus: boolean) {
    if (returnFocus && active) {
      triggerRefs[active].current?.focus();
    }

    setActive(null);
    setHovered(null);
    onBlur?.();
  }

  function toggle(field: RangeField) {
    if (active === field) {
      close(false);
      return;
    }

    if (!active) {
      setAnchorField(field);
    }

    setActive(field);
  }

  function select(day: string) {
    if (!active) {
      return;
    }

    const { range, next } = selectRangeDay(value, active, day);
    onChange(range);

    if (next) {
      setActive(next);
      return;
    }

    close(true);
  }

  function clear() {
    onChange({ start: '', end: '' });
    setActive('start');
  }

  /** Tab para fora do calendário fecha. Clique em área sem foco (relatedTarget nulo) não. */
  function handlePopoverBlur(event: FocusEvent<HTMLElement>) {
    const next = event.relatedTarget;
    const staysInside =
      !next || event.currentTarget.contains(next) || anchorRef.current?.contains(next);

    if (!staysInside) {
      close(false);
    }
  }

  return {
    active,
    anchorField,
    displayRange: active ? previewRange(value, active, hovered) : value,
    toggle,
    select,
    clear,
    close,
    setHovered,
    handlePopoverBlur,
  };
}

export { useDateRange };
