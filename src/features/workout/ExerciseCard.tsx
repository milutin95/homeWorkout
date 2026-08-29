import { Pressable, View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { Tag } from '../../components/Tag';
import { colors, space } from '../../theme';

export type BadgeView = { text: string; kind: 'new' | 'prev' | 'better' | 'same' | 'worse' };

type Props = {
  name: string; setsLabel: string; rir: string | null; isWeighted: boolean; done: boolean; open: boolean;
  badge: BadgeView; onToggleOpen: () => void; children?: React.ReactNode;
};

const badgeColor: Record<BadgeView['kind'], string> = {
  new: colors.muted, prev: colors.muted, better: colors.accent, same: colors.warn, worse: colors.accent2,
};

export function ExerciseCard({ name, setsLabel, rir, isWeighted, done, open, badge, onToggleOpen, children }: Props) {
  return (
    <View style={[styles.card, done && styles.cardDone]}>
      <Pressable testID="ex-header" onPress={onToggleOpen} style={styles.header}>
        <View style={[styles.check, done && styles.checkDone]}>
          <AppText testID="ex-check" size={11} color={colors.black}>{done ? '✓' : ''}</AppText>
        </View>
        <View style={styles.info}>
          <AppText weight="700" size={14} numberOfLines={1} color={done ? colors.muted : colors.text}
            style={done ? styles.strike : undefined}>{name}</AppText>
          <View style={styles.meta}>
            <Tag color="accent">{setsLabel}</Tag>
            {rir ? <Tag color="accent2">{rir}</Tag> : null}
            {isWeighted ? <Tag color="accent3">+ POJAS</Tag> : null}
          </View>
        </View>
        <View style={styles.right}>
          <View style={[styles.badge, { borderColor: badge.kind === 'new' || badge.kind === 'prev' ? colors.border : badgeColor[badge.kind] + '40' }]}>
            <AppText size={10} color={badgeColor[badge.kind]}>{badge.text}</AppText>
          </View>
          <AppText size={12} color={colors.muted}>{open ? '▲' : '▼'}</AppText>
        </View>
      </Pressable>
      {open && children ? <View testID="set-panel" style={styles.panel}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, overflow: 'hidden' },
  cardDone: { borderColor: colors.doneBorder },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 12, paddingHorizontal: space.lg },
  check: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.border2, alignItems: 'center', justifyContent: 'center' },
  checkDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  info: { flex: 1, minWidth: 0 },
  strike: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', gap: 5, marginTop: 3, flexWrap: 'wrap' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { backgroundColor: colors.surface2, borderWidth: 1, borderRadius: 3, paddingVertical: 2, paddingHorizontal: 6 },
  panel: { paddingHorizontal: space.lg, paddingBottom: space.lg },
});
