import { Tabs } from 'expo-router';
import { C } from '../../theme';
import { tabOpts } from '../../components/ui';

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green }}>
      <Tabs.Screen name="index" options={{ title: 'Market', ...tabOpts('storefront') }} />
      <Tabs.Screen name="bids" options={{ title: 'My bids', ...tabOpts('receipt') }} />
    </Tabs>
  );
}
