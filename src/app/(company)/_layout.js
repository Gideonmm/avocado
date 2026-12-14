import { Tabs } from 'expo-router';
import { C } from '../../theme';
import { tabOpts } from '../../components/ui';

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green }}>
      <Tabs.Screen name="index" options={{ title: 'Dashboard', ...tabOpts('stats-chart') }} />
      <Tabs.Screen name="network" options={{ title: 'Network', ...tabOpts('people') }} />
      <Tabs.Screen name="services" options={{ title: 'Services', ...tabOpts('construct') }} />
    </Tabs>
  );
}
