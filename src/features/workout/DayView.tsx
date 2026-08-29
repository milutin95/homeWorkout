import { View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { ProgressBar } from '../../components/ProgressBar';
import { BlockHeader } from './BlockHeader';
import { ExerciseCard } from './ExerciseCard';
import { colors } from '../../theme';
import { useDayDetail } from '../../hooks/usePlan';
import { useUiStore } from '../../stores/uiStore';

export function DayView({ dayId }: { dayId: string }) {
  const { data: day } = useDayDetail(dayId);
  const openCards = useUiStore((s) => s.openCards);
  const toggleCard = useUiStore((s) => s.toggleCard);
  if (!day) return null;
  const total = day.blocks.reduce((n, b) => n + b.exercises.length, 0);
  return (
    <View style={styles.wrap}>
      <View style={styles.dayHeader}>
        <View>
          <AppText variant="display" size={28} spacing={3} color={day.color}>{day.title}</AppText>
          <AppText size={10} spacing={3} color={colors.muted}>{day.subtitle}</AppText>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <ProgressBar ratio={0} color={day.color} />
          <AppText size={10} spacing={1} color={colors.muted}>0 / {total}</AppText>
        </View>
      </View>
      {day.blocks.map((b) => (
        <View key={b.id} style={styles.block}>
          <BlockHeader label={b.label} color={b.color} restLabel={b.restLabel} />
          <View style={{ gap: 7 }}>
            {b.exercises.map((e) => (
              <ExerciseCard key={e.id} name={e.name} setsLabel={`${e.setCount}×${e.repRangeMin}–${e.repRangeMax}`} rir={e.rir}
                isWeighted={e.isWeighted} done={false} open={!!openCards[e.id]} badge={{ text: 'Nova', kind: 'new' }}
                onToggleOpen={() => toggleCard(e.id)} />
            ))}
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
});
