import { useLocation } from 'react-router';
import { Search as SearchIcon } from 'lucide-react';
import BackLink from '@/components/BackLink';
import Container from '@/components/Container';
import TextField from '@/components/TextField';
import { DESTINATION_CATEGORY_LABEL, SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { ROUTES } from '@/constants/routes';
import { DestinationResults, SpotResults } from '@/pages/Search/components/SearchResults';
import { useSearchParamsState, type SearchKind } from '@/pages/Search/hooks/useSearchParamsState';
import { destinationCategorySchema } from '@/services/destinations/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import { cn } from '@/utils/cn';
import { pageTitle } from '@/utils/pageTitle';
import { searchNonce } from '@/utils/search';

const KINDS: { value: SearchKind; label: string }[] = [
  { value: 'destinos', label: 'Destinos' },
  { value: 'pontos', label: 'Atividades' },
];

const PILL_CLASSES =
  'flex h-9.5 cursor-pointer items-center rounded-full px-4 whitespace-nowrap text-on-surface-muted transition-colors duration-(--vj-duration-fast) type-label hover:text-on-surface';

interface PillGroupProps {
  legend: string;
  options: { value: string | null; label: string }[];
  value: string | null;
  onChange: (value: string | null) => void;
}

/** Pílulas de escolha única (DS `tabs`), que rolam para o lado no celular. */
function PillGroup({ legend, options, value, onChange }: PillGroupProps) {
  return (
    <fieldset className="-mx-margin-mobile min-w-0 [scrollbar-width:none] overflow-x-auto px-margin-mobile sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      <legend className="sr-only">{legend}</legend>
      <div className="inline-flex gap-1 rounded-full bg-surface-sunken p-1">
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              PILL_CLASSES,
              option.value === value && 'bg-surface-raised text-on-surface'
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Busca de destinos e pontos turísticos pelo nome, com filtro de categoria. Tudo fica na URL. */
function SearchContent() {
  const search = useSearchParamsState();
  const categories =
    search.kind === 'pontos'
      ? spotCategorySchema.options.map((value) => ({ value, label: SPOT_CATEGORY_LABEL[value] }))
      : destinationCategorySchema.options.map((value) => ({
          value,
          label: DESTINATION_CATEGORY_LABEL[value],
        }));

  return (
    <Container className="flex flex-col gap-lg pt-md pb-3xl">
      <title>{pageTitle('Buscar')}</title>
      <BackLink fallback={ROUTES.home} label="Voltar" />
      <h1 className="m-0 type-headline-lg">Buscar lugares</h1>
      <div className="max-w-[36rem]">
        <TextField
          label="O que você procura"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          placeholder={
            search.kind === 'pontos' ? 'Lago Negro, Cristo Redentor…' : 'Gramado, Salvador…'
          }
          value={search.term}
          onChange={(event) => search.setTerm(event.target.value)}
          autoComplete="off"
          className="[&_input]:bg-surface-raised [&_input]:pr-11"
          endSlot={
            <SearchIcon
              size={18}
              strokeWidth={1.75}
              aria-hidden
              className="mr-2.5 text-on-surface-muted"
            />
          }
        />
      </div>
      <PillGroup
        legend="O que buscar"
        options={KINDS}
        value={search.kind}
        onChange={(value) => search.setKind(value === 'pontos' ? 'pontos' : 'destinos')}
      />
      <PillGroup
        legend="Categoria"
        options={[{ value: null, label: 'Todas' }, ...categories]}
        value={search.category ?? null}
        onChange={search.setCategory}
      />
      {/* Os cartões são h3: o leitor de tela chega neles por uma seção "Resultados". */}
      <h2 className="sr-only">Resultados</h2>
      {search.kind === 'pontos' ? (
        <SpotResults
          query={search.query}
          category={spotCategorySchema.safeParse(search.category).data}
        />
      ) : (
        <DestinationResults
          query={search.query}
          category={destinationCategorySchema.safeParse(search.category).data}
        />
      )}
    </Container>
  );
}

/** A busca da barra do topo recomeça a tela com o termo novo, mesmo com ela já aberta. */
function Search() {
  const { state } = useLocation();
  return <SearchContent key={searchNonce(state)} />;
}

export default Search;
