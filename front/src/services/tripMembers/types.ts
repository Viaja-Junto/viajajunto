import type { z } from 'zod';
import type {
  createTripMemberBodySchema,
  memberPermissionSchema,
  tripMemberPageSchema,
  tripMemberSchema,
  updateTripMemberBodySchema,
} from '@/services/tripMembers/schemas';

type MemberPermission = z.infer<typeof memberPermissionSchema>;
type TripMember = z.infer<typeof tripMemberSchema>;
type TripMemberPage = z.infer<typeof tripMemberPageSchema>;
type UpdateTripMemberBody = z.infer<typeof updateTripMemberBodySchema>;
type CreateTripMemberBody = z.infer<typeof createTripMemberBodySchema>;

export type {
  CreateTripMemberBody,
  MemberPermission,
  TripMember,
  TripMemberPage,
  UpdateTripMemberBody,
};
