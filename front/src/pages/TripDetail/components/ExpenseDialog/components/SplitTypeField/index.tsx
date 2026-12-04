import type { SplitType } from '@/services/tripExpenses/types';
import { cn } from '@/utils/cn';

const OPTIONS: { value: SplitType; label: string }[] = [
  { value: 'EQUAL', label: 'Igual' },
  { value: 'EXACT', label: 'Valores diferentes' },
];

interface SplitTypeFieldProps {
  value: SplitType;
  onChange: (value: SplitType) => void;
}

/** "Como dividir": igual entre as pessoas ou um valor para cada uma. Pílulas sobre um grupo de rádios. */
function SplitTypeField({ value, onChange }: SplitTypeFieldProps) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-xs border-0 p-0">
      <legend className="mb-xs p-0 text-on-surface type-label">Como dividir</legend>
      <div className="inline-flex self-start rounded-full bg-surface-sunken p-1">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex h-9.5 cursor-pointer items-center rounded-full px-4 whitespace-nowrap text-on-surface-muted transition-colors duration-(--vj-duration-fast) type-label has-focus-visible:ring-2 has-focus-visible:ring-primary',
              value === option.value && 'bg-surface-raised text-on-surface'
            )}
          >
            <input
              type="radio"
              name="splitType"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default SplitTypeField;
