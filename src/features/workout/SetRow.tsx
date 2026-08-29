import { View, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { NumberField } from '../../components/NumberField';
import { colors } from '../../theme';
import type { Delta } from '../../lib/compare';

type Props = {
  index: number; prevLabel: string; delta: Delta; weight: number | null; reps: number | null; done: boolean; isWeighted: boolean;
  onWeight: (v: number | null) => void; onReps: (v: number | null) => void; onToggleDone: () => void;
};

const deltaColor: Record<Delta['kind'], string> = { up: colors.accent, down: colors.accent2, eq: colors.warn, none: 'transparent' };

export function SetRow({ index, prevLabel, delta, weight, reps, done, isWeighted, onWeight, onReps, onToggleDone }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="display" size={18} color={colors.muted} style={styles.num}>{String(index + 1)}</AppText>
      <AppText size={10} color={colors.muted} style={styles.prev}>{prevLabel}</AppText>
      <View style={styles.cell}>
        <NumberField value={weight} onCommit={onWeight} placeholder={isWeighted ? '0' : 'kg'} step={0.5} testID={`w-${index}`} />
        <AppText weight="700" size={10} color={deltaColor[delta.kind]} style={styles.delta}>{delta.text || ' '}</AppText>
      </View>
      <View style={styles.cell}>
        <NumberField value={reps} onCommit={onReps} placeholder="rep" step={1} testID={`r-${index}`} />
        <AppText size={10} style={styles.delta}>{' '}</AppText>
      </View>
      <Pressable testID={`set-done-${index}`} onPress={onToggleDone} style={[styles.doneBtn, done && styles.doneBtnChecked]}>
        <AppText size={13} color={colors.black}>{done ? '✓' : ''}</AppText>
      </Pressable>
    </View>
  );
}

export function SetTableHeader({ isWeighted }: { isWeighted: boolean }) {
  const h = (t: string, flex?: number, w?: number) => (
    <AppText key={t} weight="700" size={10} spacing={1.5} color={colors.muted} style={[styles.th, flex ? { flex } : null, w ? { width: w } : null]}>{t}</AppText>
  );
  return (
    <View style={[styles.row, styles.thead]}>
      {h('#', undefined, 34)}{h('PRETH.', 1)}{h(isWeighted ? 'POJAS (kg)' : 'TEŽINA (kg)', undefined, 72)}{h('PONAV.', undefined, 72)}{h('✓', undefined, 34)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: 4 },
  thead: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 8 },
  th: { textAlign: 'center' },
  num: { width: 34 },
  prev: { flex: 1, textAlign: 'center' },
  cell: { width: 72, alignItems: 'center' },
  delta: { marginTop: 2, minHeight: 14, textAlign: 'center' },
  doneBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: colors.border2, alignItems: 'center', justifyContent: 'center', marginLeft: 2 },
  doneBtnChecked: { backgroundColor: colors.accent, borderColor: colors.accent },
});
