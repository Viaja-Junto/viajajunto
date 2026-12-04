import { Controller } from 'react-hook-form';
import { UserPlus } from 'lucide-react';
import Button from '@/components/Button';
import FormAlert from '@/components/FormAlert';
import SearchField from '@/components/SearchField';
import SelectField from '@/components/SelectField';
import { useAddPersonForm } from '@/pages/TripDetail/components/AddPersonForm/hooks/useAddPersonForm';
import { USER_SEARCH_MIN, useUserSearch } from '@/services/users/queries';
import { PEOPLE_ROLE_LABELS } from '@/utils/tripLabels';

const PERMISSION_OPTIONS = [
  { value: 'VIEWER', label: PEOPLE_ROLE_LABELS.VIEWER },
  { value: 'EDITOR', label: PEOPLE_ROLE_LABELS.EDITOR },
];

interface AddPersonFormProps {
  tripId: string;
  /** Quem já está na viagem (dono e membros): não aparece na busca. */
  peopleIds: string[];
}

/** Adiciona alguém que já tem conta direto na viagem, buscando pelo nome ou e-mail. */
function AddPersonForm({ tripId, peopleIds }: AddPersonFormProps) {
  const { form, person, choose, onSubmit, submitting, errorMessage } = useAddPersonForm(tripId);

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <SearchField
        label="Pessoa"
        hint="Busque pelo nome ou e-mail de quem já tem conta."
        placeholder="Nome ou e-mail"
        value={person}
        onChange={choose}
        error={form.formState.errors.userId?.message}
        useSearch={useUserSearch}
        minLength={USER_SEARCH_MIN}
        hide={(user) => peopleIds.includes(user.id)}
        keyOf={(user) => user.id}
        labelOf={(user) => user.name}
        renderOption={(user) => ({ title: user.name, detail: user.email })}
        noun="pessoas"
        notFound="Ninguém encontrado"
      />
      <Controller
        control={form.control}
        name="permission"
        render={({ field }) => (
          <SelectField
            label="Papel"
            options={PERMISSION_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Button type="submit" variant="soft" loading={submitting}>
        <UserPlus size={18} strokeWidth={1.75} aria-hidden />
        Adicionar à viagem
      </Button>
    </form>
  );
}

export default AddPersonForm;
