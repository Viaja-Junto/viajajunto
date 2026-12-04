import { useId, useRef } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import Popover from '@/components/Popover';
import { useSelect, type SelectOption } from '@/components/SelectField/hooks/useSelect';
import { fieldClasses, fieldMessageClasses } from '@/components/TextField/styles';
import { cn } from '@/utils/cn';

interface SelectFieldProps {
  label: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** Chamado quando o campo perde o foco (o RHF marca como "tocado"). */
  onBlur?: () => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  id?: string;
  className?: string;
}

/** Lista de opções do DS: o campo abre uma lista própria, com teclado (setas, Enter, Esc, letra). */
function SelectField({
  label,
  options,
  value,
  onChange,
  onBlur,
  error,
  hint,
  placeholder = 'Escolher',
  id,
  className,
}: SelectFieldProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;
  const messageId = `${triggerId}-message`;
  const message = error ?? hint;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const select = useSelect({ options, value, onChange });
  const selected = options.find((option) => option.value === value);

  function optionId(index: number) {
    return `${listboxId}-${index}`;
  }

  function handleBlur() {
    select.close();
    onBlur?.();
  }

  return (
    <div className={cn('flex flex-col gap-xs', className)}>
      <label id={labelId} htmlFor={triggerId} className="text-on-surface type-label">
        {label}
      </label>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- select próprio no padrão "select-only combobox" da WAI-ARIA: o <select> nativo não deixa estilizar a lista.
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={select.open}
        aria-controls={listboxId}
        aria-activedescendant={select.open ? optionId(select.activeIndex) : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        onClick={select.toggle}
        onKeyDown={select.onKeyDown}
        onBlur={handleBlur}
        className={fieldClasses(
          Boolean(error),
          'flex cursor-pointer items-center justify-between gap-sm text-left'
        )}
      >
        <span className={cn('truncate', !selected && 'text-on-surface-muted')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={18}
          strokeWidth={1.75}
          aria-hidden
          className={cn(
            'shrink-0 text-on-surface-muted transition-transform duration-(--vj-duration-fast) motion-reduce:transition-none',
            select.open && 'rotate-180'
          )}
        />
      </button>
      <Popover open={select.open} onClose={select.close} anchorRef={triggerRef} matchAnchorWidth>
        {/* O foco fica no campo: o clique na lista não pode tirar o foco dele. */}
        <div
          id={listboxId}
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- lista do select próprio (veja o combobox acima).
          role="listbox"
          aria-labelledby={labelId}
          onPointerDown={(event) => event.preventDefault()}
          className="flex max-h-72 flex-col overflow-y-auto"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;

            return (
              <div
                key={option.value}
                id={optionId(index)}
                // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- opção do select próprio.
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                onClick={() => select.choose(index)}
                onKeyDown={select.onKeyDown}
                onPointerMove={() => select.setActiveIndex(index)}
                className={cn(
                  'flex h-11 cursor-pointer items-center justify-between gap-md rounded-sm px-sm type-body',
                  index === select.activeIndex && 'bg-surface-sunken'
                )}
              >
                {option.label}
                {isSelected && <Check size={18} strokeWidth={1.75} aria-hidden />}
              </div>
            );
          })}
        </div>
      </Popover>
      {message && (
        <p id={messageId} className={fieldMessageClasses(Boolean(error))}>
          {message}
        </p>
      )}
    </div>
  );
}

export default SelectField;
export type { SelectOption };
