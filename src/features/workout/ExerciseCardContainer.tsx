import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { ExerciseCard } from './ExerciseCard';
import { SetRow, SetTableHeader } from './SetRow';
import { AppText } from '../../components/AppText';
import { colors, fonts } from '../../theme';
import { compareSets, exerciseBadge, formatPrevSet } from '../../lib/compare';
import { usePreviousSets, useSessionMutations } from '../../hooks/useSession';
import { useUiStore } from '../../stores/uiStore';
import type { SessionExercise, SessionSet } from '../../db/schema';

type Props = {
  sessionExercise: SessionExercise & { sets: SessionSet[] };
  dayId: string; planId: string; setsLabel: string; rir: string | null;
  onExerciseCompleted: (se: SessionExercise & { sets: SessionSet[] }) => void;
};

export function ExerciseCardContainer({ sessionExercise: se, dayId, planId, setsLabel, rir, onExerciseCompleted }: Props) {
  const { data: prev } = usePreviousSets(dayId, se.exerciseId, se.nameSnapshot);
  const m = useSessionMutations(dayId, planId);
  const open = useUiStore((s) => !!s.openCards[se.id]);
  const toggleCard = useUiStore((s) => s.toggleCard);
  const badge = exerciseBadge(prev ?? null, se.sets);

  const onToggleSet = async (set: SessionSet) => {
    const allOtherDone = se.sets.filter((s) => s.id !== set.id).every((s) => s.done);
    const completed = await m.toggleSet(se.id, set.id, set.done, allOtherDone);
    if (completed) onExerciseCompleted(se);
  };
  const onMarkAll = async () => {
    await m.markAll(se.id);
    onExerciseCompleted(se);
  };

  return (
    <ExerciseCard name={se.nameSnapshot} setsLabel={setsLabel} rir={rir} isWeighted={se.isWeightedSnapshot} done={se.done}
      open={open} badge={badge} onToggleOpen={() => toggleCard(se.id)}>
      <SetTableHeader isWeighted={se.isWeightedSnapshot} />
      {se.sets.map((set, i) => {
        const p = prev?.[i] ?? null;
        return (
          <SetRow key={set.id} index={i} prevLabel={formatPrevSet(p, se.isWeightedSnapshot)} delta={compareSets(p?.weight ?? null, set.weight)}
            weight={set.weight} reps={set.reps} done={set.done} isWeighted={se.isWeightedSnapshot}
            onWeight={(v) => m.updateSet(set.id, { weight: v })} onReps={(v) => m.updateSet(set.id, { reps: v })}
            onToggleDone={() => onToggleSet(set)} />
        );
      })}
      <View style={styles.footer}>
        <TextInput defaultValue={se.note} onEndEditing={(e) => m.setNote(se.id, e.nativeEvent.text)} placeholder="Beleška..."
          placeholderTextColor={colors.muted} style={styles.note} />
        <Pressable onPress={onMarkAll} style={styles.markAll}>
          <AppText weight="700" size={11} spacing={1} color={colors.black}>ZAVRŠI SVE ✓</AppText>
        </Pressable>
      </View>
    </ExerciseCard>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  note: { flex: 1, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, color: colors.text, fontFamily: fonts.body400, fontSize: 12, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 5, height: 34 },
  markAll: { backgroundColor: colors.accent, paddingVertical: 8, paddingHorizontal: 13, borderRadius: 5 },
});
