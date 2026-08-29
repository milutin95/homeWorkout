import { Alert } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { db } from '../db/client';
import {
  getOrCreateOpenSession, getPreviousSets, getPlanProgress, updateSet, setExerciseDone, setAllSetsDone,
  updateExerciseNote, completeSession, discardOpenSession,
} from '../repositories/sessions';
import { queryKeys } from './queryKeys';

type SetPatch = { weight?: number | null; reps?: number | null; done?: boolean };

export function useOpenSession(dayId: string) {
  return useQuery({ queryKey: queryKeys.session(dayId), queryFn: () => getOrCreateOpenSession(db, dayId) });
}

export function usePreviousSets(dayId: string, exerciseId: string, name: string) {
  return useQuery({ queryKey: queryKeys.previousSets(dayId, exerciseId), queryFn: () => getPreviousSets(db, dayId, exerciseId, name) });
}

export function usePlanProgress(planId: string | undefined) {
  return useQuery({ queryKey: queryKeys.planProgress(planId ?? ''), queryFn: () => getPlanProgress(db, planId!), enabled: !!planId });
}

function reportError(e: unknown) {
  console.error(e);
  Alert.alert('Nije sačuvano', 'Probaj ponovo.');
}

export function useSessionMutations(dayId: string, planId: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.session(dayId) });
    qc.invalidateQueries({ queryKey: queryKeys.planProgress(planId) });
  };
  const opts = { onSuccess: invalidate, onError: reportError };

  const updateSetM = useMutation({ mutationFn: async (a: { setId: string; patch: SetPatch }) => updateSet(db, a.setId, a.patch), ...opts });
  const toggleSetM = useMutation({
    mutationFn: async (a: { sessionExerciseId: string; setId: string; currentlyDone: boolean; allOtherDone: boolean }) => {
      const nextDone = !a.currentlyDone;
      updateSet(db, a.setId, { done: nextDone });
      setExerciseDone(db, a.sessionExerciseId, nextDone && a.allOtherDone);
      return nextDone && a.allOtherDone;
    }, ...opts,
  });
  const markAllM = useMutation({ mutationFn: async (sessionExerciseId: string) => setAllSetsDone(db, sessionExerciseId), ...opts });
  const noteM = useMutation({ mutationFn: async (a: { sessionExerciseId: string; note: string }) => updateExerciseNote(db, a.sessionExerciseId, a.note), ...opts });
  const completeM = useMutation({
    mutationFn: async (sessionId: string) => completeSession(db, sessionId),
    onSuccess: () => { invalidate(); qc.invalidateQueries({ queryKey: ['previousSets'] }); },
    onError: reportError,
  });
  const discardM = useMutation({ mutationFn: async () => discardOpenSession(db, dayId), ...opts });

  return {
    updateSet: (setId: string, patch: SetPatch) => updateSetM.mutate({ setId, patch }),
    toggleSet: (sessionExerciseId: string, setId: string, currentlyDone: boolean, allOtherDone: boolean) =>
      toggleSetM.mutateAsync({ sessionExerciseId, setId, currentlyDone, allOtherDone }),
    markAll: (sessionExerciseId: string) => markAllM.mutateAsync(sessionExerciseId),
    setNote: (sessionExerciseId: string, note: string) => noteM.mutate({ sessionExerciseId, note }),
    completeSession: (sessionId: string) => completeM.mutate(sessionId),
    discard: () => discardM.mutate(),
  };
}
