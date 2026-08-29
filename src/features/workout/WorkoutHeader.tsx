import { View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';
import { formatDateSr, todayIso } from '../../lib/time';

export function WorkoutHeader({ done, total }: { done: number; total: number }) {
  return (
    <View style={styles.header}>
      <AppText variant="display" size={36} spacing={4} color={colors.accent}>
        KUĆNA<AppText variant="display" size={36} color={colors.text} style={{ opacity: 0.25 }}>.</AppText>
      </AppText>
      <View style={{ alignItems: 'flex-end' }}>
        <AppText size={11} spacing={2} color={colors.muted}>{formatDateSr(todayIso()).toUpperCase()}</AppText>
        <AppText variant="display" size={22} spacing={2} color={colors.accent}>{done} / {total}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 24, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
});
