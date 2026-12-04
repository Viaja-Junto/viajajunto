import { useSearchParams } from 'react-router';
import { tripStatusSchema } from '@/services/trips/schemas';

const STATUS_PARAM = 'status';

/** Filtro de status guardado na URL (`/viagens?status=PLANNING`). Valor inválido vale "todas". */
function useStatusFilter() {
  const [searchParams] = useSearchParams();
  const parsed = tripStatusSchema.safeParse(searchParams.get(STATUS_PARAM));

  return parsed.success ? parsed.data : undefined;
}

export { STATUS_PARAM, useStatusFilter };
