import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme';
import { useActivePlan } from '../../hooks/usePlan';
import { useUiStore } from '../../stores/uiStore';
import { WorkoutHeader } from './WorkoutHeader';
import { DayChips } from './DayChips';
import { DayView } from './DayView';
import { AppText } from '../../components/AppText';

export function WorkoutScreen() {
  const { data } = useActivePlan();
  const selectedDayId = useUiStore((s) => s.selectedDayId);
  const setSelectedDayId = useUiStore((s) => s.setSelectedDayId);

  useEffect(() => {
    if (data?.days.length && (!selectedDayId || !data.days.some((d) => d.id === selectedDayId))) {
      setSelectedDayId(data.days[0].id);
    }
  }, [data, selectedDayId, setSelectedDayId]);

  if (!data) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.plan) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <AppText color={colors.muted}>Nema aktivnog plana.</AppText>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <WorkoutHeader done={0} total={0} />
      <DayChips days={data.days} selectedId={selectedDayId} completedIds={new Set()} onSelect={setSelectedDayId} />
      <ScrollView keyboardShouldPersistTaps="handled">
        {selectedDayId ? <DayView dayId={selectedDayId} planId={data.plan.id} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
