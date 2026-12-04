import type { z } from 'zod';
import type {
  addStopFormSchema,
  createTripDestinationBodySchema,
  updateTripDestinationBodySchema,
  listTripDestinationsQuerySchema,
  tripDestinationPageSchema,
  tripDestinationSchema,
} from '@/services/tripDestinations/schemas';

type TripDestination = z.infer<typeof tripDestinationSchema>;
type TripDestinationPage = z.infer<typeof tripDestinationPageSchema>;
type ListTripDestinationsQuery = z.infer<typeof listTripDestinationsQuerySchema>;
type CreateTripDestinationBody = z.infer<typeof createTripDestinationBodySchema>;
/** Valores do formulário "Adicionar parada" (o que os campos guardam). */
type AddStopForm = z.input<typeof addStopFormSchema>;
/** Formulário validado: datas vazias viram `undefined`. */
type AddStopValues = z.output<typeof addStopFormSchema>;
type UpdateTripDestinationBody = z.infer<typeof updateTripDestinationBodySchema>;

export type {
  AddStopForm,
  AddStopValues,
  CreateTripDestinationBody,
  ListTripDestinationsQuery,
  TripDestination,
  TripDestinationPage,
  UpdateTripDestinationBody,
};
