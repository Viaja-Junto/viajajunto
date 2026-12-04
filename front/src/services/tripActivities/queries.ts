import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetKeys } from '@/services/budgets/queries';
import {
  createTripActivity,
  deleteTripActivity,
  listStopActivities,
  updateTripActivity,
} from '@/services/tripActivities';
import type {
  ActivityStatus,
  CreateTripActivityBody,
  UpdateTripActivityBody,
} from '@/services/tripActivities/types';

const tripActivityKeys = {
  all: ['trip-activities'] as const,
  stop: (tripDestinationId: string) =>
    [...tripActivityKeys.all, 'stop', tripDestinationId] as const,
};

function useStopActivities(tripDestinationId: string) {
  return useQuery({
    queryKey: tripActivityKeys.stop(tripDestinationId),
    queryFn: ({ signal }) => listStopActivities(tripDestinationId, signal),
    select: (page) => page.data,
  });
}

/** As atividades da parada e o orçamento (o planejado soma o custo das atividades). */
function useInvalidateActivities(tripDestinationId: string) {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: tripActivityKeys.stop(tripDestinationId) }),
      queryClient.invalidateQueries({ queryKey: budgetKeys.all }),
    ]);
}

function useCreateTripActivity(tripDestinationId: string) {
  const invalidate = useInvalidateActivities(tripDestinationId);

  return useMutation({
    mutationFn: (body: CreateTripActivityBody) => createTripActivity(body),
    onSuccess: invalidate,
  });
}

/** Muda o horário, a duração ou o custo da atividade. */
function useUpdateTripActivity(tripDestinationId: string) {
  const invalidate = useInvalidateActivities(tripDestinationId);

  return useMutation({
    mutationFn: ({ activityId, body }: { activityId: string; body: UpdateTripActivityBody }) =>
      updateTripActivity(activityId, body),
    onSuccess: invalidate,
  });
}

interface UpdateStatusVariables {
  activityId: string;
  status: ActivityStatus;
}

function useUpdateActivityStatus(tripDestinationId: string) {
  const invalidate = useInvalidateActivities(tripDestinationId);

  return useMutation({
    mutationFn: ({ activityId, status }: UpdateStatusVariables) =>
      updateTripActivity(activityId, { status }),
    onSuccess: invalidate,
  });
}

function useDeleteTripActivity(tripDestinationId: string) {
  const invalidate = useInvalidateActivities(tripDestinationId);

  return useMutation({
    mutationFn: deleteTripActivity,
    onSuccess: invalidate,
  });
}

export {
  tripActivityKeys,
  useCreateTripActivity,
  useDeleteTripActivity,
  useStopActivities,
  useUpdateActivityStatus,
  useUpdateTripActivity,
};
