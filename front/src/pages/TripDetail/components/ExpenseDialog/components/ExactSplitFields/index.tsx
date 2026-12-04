import { useFormState, useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { fieldClasses } from '@/components/TextField/styles';
import type { AddExpenseForm } from '@/services/tripExpenses/types';
import { cn } from '@/utils/cn';
import { formatMoney, toCents } from '@/utils/money';
import type { TripPerson } from '@/utils/tripPeople';

interface ExactSplitFieldsProps {
  people: TripPerson[];
  currency: string;
  control: Control<AddExpenseForm>;
  register: UseFormRegister<AddExpenseForm>;
  error?: string;
}

/** Quanto falta (ou passou) para a soma por pessoa dar o valor da despesa. */
function remainingText(totalCents: number, sumCents: number, currency: string) {
  const diff = totalCents - sumCents;

  if (diff === 0) {
    return 'A soma confere com o valor da despesa.';
  }

  const value = formatMoney(Math.abs(diff) / 100, currency);
  return diff > 0 ? `Faltam ${value} para fechar o valor.` : `Passou ${value} do valor.`;
}

/**
 * "Valores diferentes": um campo por pessoa com o quanto ela deve. Quem fica em branco não entra
 * na conta. Embaixo, quanto falta para a soma dar o valor da despesa, enquanto a pessoa digita.
 */
function ExactSplitFields({ people, currency, control, register, error }: ExactSplitFieldsProps) {
  const [amount, shares] = useWatch({ control, name: ['amount', 'shares'] });
  const { errors } = useFormState({ control, name: 'shares' });
  const sumCents = shares.reduce((total, share) => total + toCents(share.amount), 0);
  const status = remainingText(toCents(amount), sumCents, currency);
  // O erro da soma só aparece depois de enviar, e some assim que a conta fecha.
  const showError = error !== undefined && sumCents !== toCents(amount);

  return (
    <fieldset
      aria-describedby="exact-split-status"
      className="m-0 flex min-w-0 flex-col gap-xs border-0 p-0"
    >
      <legend className="mb-xs p-0 text-on-surface type-label">Quanto cada um deve</legend>
      <ul className="m-0 flex list-none flex-col gap-sm p-0">
        {people.map((person, index) => {
          const id = `exact-share-${person.userId}`;
          const fieldError = errors.shares?.[index]?.amount?.message;

          return (
            <li key={person.userId} className="flex items-center gap-md">
              <label htmlFor={id} className="min-w-0 flex-1 truncate type-body">
                {person.isYou ? `${person.name} (você)` : person.name}
              </label>
              <input
                id={id}
                inputMode="decimal"
                placeholder="0,00"
                autoComplete="off"
                aria-invalid={fieldError ? true : undefined}
                aria-label={fieldError ? `${person.name}: ${fieldError}` : undefined}
                className={fieldClasses(Boolean(fieldError), 'w-28 shrink-0 text-right')}
                {...register(`shares.${index}.amount`)}
              />
            </li>
          );
        })}
      </ul>
      <p
        id="exact-split-status"
        aria-live="polite"
        className={cn('m-0 type-body-sm', showError ? 'text-error' : 'text-on-surface-muted')}
      >
        {showError ? `${error} ${status}` : status}
      </p>
    </fieldset>
  );
}

export default ExactSplitFields;
