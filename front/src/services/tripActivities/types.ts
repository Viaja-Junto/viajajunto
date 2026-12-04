import type { z } from 'zod';
import type {
  activityStatusSchema,
  addActivityFormSchema,
  createTripActivityBodySchema,
  tripActivityPageSchema,
  tripActivitySchema,
  updateTripActivityBodySchema,
} from '@/services/tripActivities/schemas';

type ActivityStatus = z.infer<typeof activityStatusSchema>;
type TripActivity = z.infer<typeof tripActivitySchema>;
type TripActivityPage = z.infer<typeof tripActivityPageSchema>;
type CreateTripActivityBody = z.infer<typeof createTripActivityBodySchema>;
type UpdateTripActivityBody = z.infer<typeof updateTripActivityBodySchema>;
type AddActivityForm = z.input<typeof addActivityFormSchema>;

export type {
  ActivityStatus,
  AddActivityForm,
  CreateTripActivityBody,
  TripActivity,
  TripActivityPage,
  UpdateTripActivityBody,
};
