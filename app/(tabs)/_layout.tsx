import { Tabs } from 'expo-router';
import { colors, fonts } from '../../src/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.body700, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase' },
        tabBarIconStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trening' }} />
      <Tabs.Screen name="history" options={{ title: 'Istorija' }} />
      <Tabs.Screen name="plans" options={{ title: 'Planovi' }} />
    </Tabs>
  );
}
