import type { DestinationCategory } from '@/services/destinations/types';
import type { SpotCategory } from '@/services/touristSpots/types';

const DESTINATION_CATEGORY_LABEL: Record<DestinationCategory, string> = {
  CITY: 'Cidade',
  BEACH: 'Praia',
  NATURE: 'Natureza',
  CULTURAL: 'Cultural',
};

/** Tipos de atividade do catálogo do back. */
const SPOT_CATEGORY_LABEL: Record<SpotCategory, string> = {
  TOUR: 'Passeio',
  FOOD: 'Comida',
  LODGING: 'Hospedagem',
  TRANSPORT: 'Transporte',
  OTHER: 'Outros',
};

export { DESTINATION_CATEGORY_LABEL, SPOT_CATEGORY_LABEL };
