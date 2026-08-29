import { View, StyleSheet } from 'react-native';
import { colors } from '../theme';

export function ProgressBar({ ratio, color, width = 70 }: { ratio: number; color: string; width?: number }) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <View style={[styles.track, { width }]}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 2, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});
