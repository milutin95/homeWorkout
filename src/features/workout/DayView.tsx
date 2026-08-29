import { View, Pressable, Alert, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { ProgressBar } from '../../components/ProgressBar';
import { BlockHeader } from './BlockHeader';
import { ExerciseCardContainer } from './ExerciseCardContainer';
import { colors } from '../../theme';
import { useDayDetail } from '../../hooks/usePlan';
import { useOpenSession, useSessionMutations } from '../../hooks/useSession';
import { dayProgress } from '../../lib/progress';
import { useUiStore } from '../../stores/uiStore';
import type { SessionExercise, SessionSet } from '../../db/schema';

export function DayView({ dayId, planId }: { dayId: string; planId: string }) {
  const { data: day } = useDayDetail(dayId);
  const { data: session } = useOpenSession(dayId);
  const m = useSessionMutations(dayId, planId);
  const setCompletedOverlayTitle = useUiStore((s) => s.setCompletedOverlayTitle);
  if (!day || !session) return null;

  const progress = dayProgress(session.exercises.map((e) => e.done));
  const bySessionEx = new Map(session.exercises.map((e) => [e.exerciseId, e]));

  const onExerciseCompleted = (se: SessionExercise & { sets: SessionSet[] }) => {
    const allDone = session.exercises.every((e) => e.id === se.id || e.done);
    if (allDone) {
      m.completeSession(session.id);
      setTimeout(() => setCompletedOverlayTitle(session.dayTitleSnapshot), 500);
    }
  };

  const onReset = () =>
    Alert.alert('Resetuj dan?', 'Briše sve unose za ovaj trening.', [
      { text: 'Otkaži', style: 'cancel' },
      { text: 'Resetuj', style: 'destructive', onPress: () => m.discard() },
    ]);

  return (
    <View style={styles.wrap}>
      <View style={styles.dayHeader}>
        <View>
          <AppText variant="display" size={28} spacing={3} color={day.color}>{day.title}</AppText>
          <AppText size={10} spacing={3} color={colors.muted}>{day.subtitle}</AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <ProgressBar ratio={progress.ratio} color={day.color} />
            <AppText size={10} spacing={1} color={colors.muted}>{progress.done} / {progress.total}</AppText>
          </View>
          <Pressable onPress={onReset} style={styles.resetBtn}><AppText size={11} color={colors.muted}>↺</AppText></Pressable>
        </View>
      </View>
      {day.blocks.map((b) => (
        <View key={b.id} style={styles.block}>
          <BlockHeader label={b.label} color={b.color} restLabel={b.restLabel} />
          <View style={{ gap: 7 }}>
            {b.exercises.map((e) => {
              const se = bySessionEx.get(e.id);
              if (!se) return null; // vežba dodata u plan posle početka sesije — vidi se u sledećoj sesiji
              return (
                <ExerciseCardContainer key={se.id} sessionExercise={se} dayId={dayId} planId={planId}
                  setsLabel={`${e.setCount}×${e.repRangeMin}–${e.repRangeMax}`} rir={e.rir} onExerciseCompleted={onExerciseCompleted} />
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 14, paddingBottom: 100 },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  block: { marginBottom: 16 },
  resetBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 3, paddingVertical: 5, paddingHorizontal: 9 },
});
