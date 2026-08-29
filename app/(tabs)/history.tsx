import { View } from 'react-native';
import { AppText } from '../../src/components/AppText';
import { colors } from '../../src/theme';

export default function HistoryTab() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="display" size={36} spacing={4} color={colors.accent}>ISTORIJA</AppText>
    </View>
  );
}
