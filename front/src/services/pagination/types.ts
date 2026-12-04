import type { z } from 'zod';
import type { paginationMetaSchema } from '@/services/pagination/schemas';

type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export type { PaginationMeta };
