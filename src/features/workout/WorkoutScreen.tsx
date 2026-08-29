import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme';
import { useActivePlan } from '../../hooks/usePlan';
import { usePlanProgress } from '../../hooks/useSession';
import { useUiStore } from '../../stores/uiStore';
import { WorkoutHeader } from './WorkoutHeader';
import { DayChips } from './DayChips';
import { DayView } from './DayView';
import { CompleteOverlay } from './CompleteOverlay';
import { AppText } from '../../components/AppText';

export function WorkoutScreen() {
  const { data } = useActivePlan();
  const { data: progress } = usePlanProgress(data?.plan?.id);
  const selectedDayId = useUiStore((s) => s.selectedDayId);
  const setSelectedDayId = useUiStore((s) => s.setSelectedDayId);
  const overlayTitle = useUiStore((s) => s.completedOverlayTitle);
  const setOverlayTitle = useUiStore((s) => s.setCompletedOverlayTitle);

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

  const totals = (progress ?? []).reduce((a, p) => ({ done: a.done + p.done, total: a.total + p.total }), { done: 0, total: 0 });
  const completedIds = new Set((progress ?? []).filter((p) => p.total > 0 && p.done === p.total).map((p) => p.dayId));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <WorkoutHeader done={totals.done} total={totals.total} />
      <DayChips days={data.days} selectedId={selectedDayId} completedIds={completedIds} onSelect={setSelectedDayId} />
      <ScrollView keyboardShouldPersistTaps="handled">
        {selectedDayId ? <DayView dayId={selectedDayId} planId={data.plan.id} /> : null}
      </ScrollView>
      <CompleteOverlay title={overlayTitle} onClose={() => setOverlayTitle(null)} />
    </SafeAreaView>
  );
}
