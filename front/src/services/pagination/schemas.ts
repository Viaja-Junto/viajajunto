import { z } from 'zod';

/** `meta` das listas paginadas da API (`?page=1&limit=20`, máximo 100). */
const paginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNext: z.boolean(),
  hasPrevious: z.boolean(),
});

/** Resposta paginada: `{ data: [...], meta }`. */
function paginatedSchema<Item extends z.ZodType>(item: Item) {
  return z.object({ data: z.array(item), meta: paginationMetaSchema });
}

export { paginatedSchema, paginationMetaSchema };
