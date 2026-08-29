import { Modal, View, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';

export function CompleteOverlay({ title, onClose }: { title: string | null; onClose: () => void }) {
  return (
    <Modal visible={title != null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <AppText size={60}>🏆</AppText>
        <AppText variant="display" size={48} spacing={6} color={colors.accent}>ZAVRŠENO!</AppText>
        <AppText size={13} spacing={2} color={colors.muted}>{title} — sve vežbe završene! 💪</AppText>
        <Pressable onPress={onClose} style={styles.btn}>
          <AppText variant="display" size={17} spacing={3} color={colors.black}>NAZAD NA PLAN</AppText>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,10,15,0.95)', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  btn: { marginTop: 6, backgroundColor: colors.accent, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 4 },
});
