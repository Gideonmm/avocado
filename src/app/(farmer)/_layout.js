import { Tabs } from 'expo-router';
import { C } from '../../theme';
import { tabOpts } from '../../components/ui';

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green }}>
      <Tabs.Screen name="index" options={{ title: 'Home', ...tabOpts('home') }} />
      <Tabs.Screen name="sell" options={{ title: 'Sell', ...tabOpts('leaf') }} />
      <Tabs.Screen name="services" options={{ title: 'Services', ...tabOpts('construct') }} />
    </Tabs>
  );
}
