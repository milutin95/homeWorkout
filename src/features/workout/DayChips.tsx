import { ScrollView, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';
import type { Day } from '../../db/schema';

type Props = { days: Day[]; selectedId: string | null; completedIds: Set<string>; onSelect: (id: string) => void };

export function DayChips({ days, selectedId, completedIds, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {days.map((d) => {
        const active = d.id === selectedId;
        const completed = completedIds.has(d.id);
        return (
          <Pressable key={d.id} onPress={() => onSelect(d.id)}
            style={[styles.chip, active && styles.active, !active && completed && styles.completed]}>
            <AppText weight="700" size={11} spacing={1.5}
              color={active ? colors.black : completed ? colors.doneBorder : colors.muted}>{d.label}</AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 4, paddingVertical: 12, paddingHorizontal: 14 },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, borderRadius: 4 },
  active: { backgroundColor: colors.accent, borderColor: colors.accent },
  completed: { borderColor: colors.doneBorder },
});
