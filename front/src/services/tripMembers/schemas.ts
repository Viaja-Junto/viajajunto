import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';

/** Papel de quem foi convidado. O criador não tem linha de membro: ele é o dono da viagem. */
const memberPermissionSchema = z.enum(['EDITOR', 'VIEWER']);

/** GET /trip-members, PATCH /trip-members/:id */
const tripMemberSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  userId: z.string(),
  permission: memberPermissionSchema,
  joinedAt: z.iso.datetime(),
});

const tripMemberPageSchema = paginatedSchema(tripMemberSchema);

/** PATCH /trip-members/:id */
const updateTripMemberBodySchema = z.object({ permission: memberPermissionSchema });

/** POST /trip-members (só o dono). */
const createTripMemberBodySchema = z.object({
  tripId: z.string(),
  userId: z.string(),
  permission: memberPermissionSchema,
});

export {
  createTripMemberBodySchema,
  memberPermissionSchema,
  tripMemberPageSchema,
  tripMemberSchema,
  updateTripMemberBodySchema,
};
