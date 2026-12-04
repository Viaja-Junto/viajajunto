import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { destinationCategorySchema } from '@/services/destinations/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';

/** Espera a pessoa parar de digitar antes de gravar o termo na URL (e buscar). */
const SEARCH_DEBOUNCE_MS = 300;

type SearchKind = 'destinos' | 'pontos';

/**
 * Estado da busca na URL (`?q=gramado&tipo=pontos&categoria=PARK`): dá para voltar, recarregar e
 * mandar o link. O termo digitado fica num estado local e vai para a URL com uma pausa.
 */
function useSearchParamsState() {
  const [params, setParams] = useSearchParams();
  const kind: SearchKind = params.get('tipo') === 'pontos' ? 'pontos' : 'destinos';
  const categorySchema = kind === 'pontos' ? spotCategorySchema : destinationCategorySchema;
  const category = categorySchema.safeParse(params.get('categoria')).data;
  const [term, setTerm] = useState(params.get('q') ?? '');
  const debounced = useDebouncedValue(term.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);

        if (debounced) {
          next.set('q', debounced);
        } else {
          next.delete('q');
        }

        return next;
      },
      { replace: true }
    );
  }, [debounced, setParams]);

  function update(changes: Record<string, string | null>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        Object.entries(changes).forEach(([key, value]) => {
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
        });
        return next;
      },
      { replace: true }
    );
  }

  return {
    term,
    setTerm,
    query: params.get('q') ?? '',
    kind,
    category,
    setKind: (next: SearchKind) =>
      update({ tipo: next === 'pontos' ? 'pontos' : null, categoria: null }),
    setCategory: (next: string | null) => update({ categoria: next }),
  };
}

export { useSearchParamsState };
export type { SearchKind };
