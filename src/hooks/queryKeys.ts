export const queryKeys = {
  activePlan: ['activePlan'] as const,
  day: (dayId: string) => ['day', dayId] as const,
  session: (dayId: string) => ['session', dayId] as const,
  previousSets: (dayId: string, exerciseId: string) => ['previousSets', dayId, exerciseId] as const,
  planProgress: (planId: string) => ['planProgress', planId] as const,
};
