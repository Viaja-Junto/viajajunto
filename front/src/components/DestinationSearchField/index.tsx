import SearchField from '@/components/SearchField';
import { DESTINATION_SEARCH_MIN, useDestinationSearch } from '@/services/destinations/queries';
import type { Destination } from '@/services/destinations/types';

interface DestinationSearchFieldProps {
  label: string;
  value: Destination | null;
  onChange: (destination: Destination | null) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
}

/** Busca de destinos publicados pelo nome ("Gramado, Brasil"). */
function DestinationSearchField(props: DestinationSearchFieldProps) {
  return (
    <SearchField
      {...props}
      placeholder="Gramado, Porto Alegre…"
      useSearch={useDestinationSearch}
      minLength={DESTINATION_SEARCH_MIN}
      keyOf={(destination) => destination.id}
      labelOf={({ name, country }) => `${name}, ${country}`}
      renderOption={({ name, country }) => ({ title: name, detail: country })}
      noun="destinos"
      notFound="Nenhum destino encontrado"
    />
  );
}

export default DestinationSearchField;
