import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, AccentKey } from '../theme';

const rgba: Record<AccentKey, { bg: string; border: string }> = {
  accent: { bg: 'rgba(200,255,0,0.08)', border: 'rgba(200,255,0,0.18)' },
  accent2: { bg: 'rgba(255,77,109,0.08)', border: 'rgba(255,77,109,0.18)' },
  accent3: { bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.18)' },
  warn: { bg: 'rgba(255,183,0,0.08)', border: 'rgba(255,183,0,0.18)' },
};

export function Tag({ color, children }: { color: AccentKey; children: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: rgba[color].bg, borderColor: rgba[color].border }]}>
      <AppText weight="700" size={10} spacing={0.5} color={colors[color]}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { paddingVertical: 2, paddingHorizontal: 7, borderRadius: 3, borderWidth: 1 },
});
