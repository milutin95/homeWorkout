import { useQuery } from '@tanstack/react-query';
import { db } from '../db/client';
import { getActivePlan, getDaysForPlan, getDayDetail } from '../repositories/plans';
import { queryKeys } from './queryKeys';

export function useActivePlan() {
  return useQuery({
    queryKey: queryKeys.activePlan,
    queryFn: () => {
      const plan = getActivePlan(db);
      return { plan, days: plan ? getDaysForPlan(db, plan.id) : [] };
    },
  });
}

export function useDayDetail(dayId: string | null) {
  return useQuery({
    queryKey: queryKeys.day(dayId ?? ''),
    queryFn: () => getDayDetail(db, dayId!),
    enabled: !!dayId,
  });
}
