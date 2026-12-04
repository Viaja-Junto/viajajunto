import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { TripPerson } from '@/utils/tripPeople';

interface PeoplePickerProps {
  legend: string;
  people: TripPerson[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
}

/** Escolha de várias pessoas em pílulas que ligam e desligam (com quem dividir uma despesa). */
function PeoplePicker({ legend, people, value, onChange, error }: PeoplePickerProps) {
  function toggle(userId: string) {
    onChange(value.includes(userId) ? value.filter((id) => id !== userId) : [...value, userId]);
  }

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-xs border-0 p-0">
      <legend className="mb-xs p-0 text-on-surface type-label">{legend}</legend>
      <div className="flex flex-wrap gap-sm">
        {people.map((person) => {
          const selected = value.includes(person.userId);

          return (
            <button
              key={person.userId}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(person.userId)}
              className={cn(
                'inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 ring-1 ring-outline transition-colors duration-(--vj-duration-fast) ring-inset type-label',
                selected ? 'bg-primary text-on-primary ring-0' : 'bg-surface-raised text-on-surface'
              )}
            >
              {selected && <Check size={16} strokeWidth={2} aria-hidden />}
              {person.isYou ? `${person.name} (você)` : person.name}
            </button>
          );
        })}
      </div>
      {error && <p className="m-0 text-error type-body-sm">{error}</p>}
    </fieldset>
  );
}

export default PeoplePicker;
