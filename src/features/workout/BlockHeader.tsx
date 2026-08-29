import { View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';

export function BlockHeader({ label, color, restLabel }: { label: string; color: string; restLabel: string }) {
  return (
    <View style={styles.row}>
      <View style={[styles.label, { borderColor: color }]}>
        <AppText variant="display" size={13} spacing={3} color={color}>BLOK {label}</AppText>
      </View>
      <AppText size={10} spacing={1} color={colors.muted}>⏱ {restLabel}</AppText>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  label: { borderWidth: 1, borderRadius: 3, paddingVertical: 3, paddingHorizontal: 10 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
});
