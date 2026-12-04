import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';

/** `PENDING` ainda está "em aberto"; `CONFIRMED` foi reservada ou combinada; `COMPLETED` aconteceu. */
const activityStatusSchema = z.enum(['PENDING', 'CONFIRMED', 'COMPLETED']);

/**
 * Atividade de uma parada: uma atividade do catálogo agendada. GET/POST/PATCH /trip-activities.
 * O back chama a atividade de `activityCatalogId`; as telas usam `touristSpotId`.
 */
const tripActivitySchema = z
  .object({
    id: z.string(),
    tripDestinationId: z.string(),
    activityCatalogId: z.string(),
    dateTime: z.iso.datetime().nullable(),
    durationMinutes: z.number().int().nullable(),
    expectedCost: z.number().nullable(),
    status: activityStatusSchema,
  })
  .transform(({ activityCatalogId, ...activity }) => ({
    ...activity,
    touristSpotId: activityCatalogId,
  }));

const tripActivityPageSchema = paginatedSchema(tripActivitySchema);

/** POST /trip-activities. Os limites são os do back (CreateTripActivityDto). */
const createTripActivityBodySchema = z.object({
  tripDestinationId: z.string(),
  touristSpotId: z.string(),
  dateTime: z.iso.datetime().optional(),
  durationMinutes: z.number().int().min(1).max(10080).optional(),
  expectedCost: z.number().min(0).optional(),
});

/** PATCH /trip-activities/:id. `null` apaga o horário, a duração ou o custo. */
const updateTripActivityBodySchema = z.object({
  status: activityStatusSchema.optional(),
  dateTime: z.iso.datetime().nullable().optional(),
  durationMinutes: z.number().int().min(1).max(10080).nullable().optional(),
  expectedCost: z.number().min(0).nullable().optional(),
});

/** Custo digitado: "45", "45,90" ou "45.90". */
const COST_PATTERN = /^\d{1,7}([.,]\d{1,2})?$/;

/** Formulário "Adicionar atividade": os campos guardam texto, e a tela monta o corpo. */
const addActivityFormSchema = z
  .object({
    touristSpotId: z.string().min(1, 'Escolha um ponto turístico.'),
    day: z.string(),
    time: z.string(),
    duration: z.string(),
    cost: z
      .string()
      .trim()
      .refine(
        (cost) => cost === '' || COST_PATTERN.test(cost),
        'Use só números, como 45 ou 45,90.'
      ),
  })
  .refine((form) => (form.day === '') === (form.time === ''), {
    path: ['time'],
    message: 'Escolha o dia e o horário juntos, ou deixe os dois em branco.',
  });

export {
  activityStatusSchema,
  addActivityFormSchema,
  createTripActivityBodySchema,
  tripActivityPageSchema,
  tripActivitySchema,
  updateTripActivityBodySchema,
};
