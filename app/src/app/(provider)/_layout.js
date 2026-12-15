import { Tabs } from 'expo-router';
import { C } from '../../theme';
import { tabOpts } from '../../components/ui';

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green }}>
      <Tabs.Screen name="index" options={{ title: 'My services', ...tabOpts('pricetag') }} />
      <Tabs.Screen name="requests" options={{ title: 'Requests', ...tabOpts('mail') }} />
    </Tabs>
  );
}
