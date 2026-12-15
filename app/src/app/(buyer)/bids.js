import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, Mute, Btn, Badge } from '../../components/ui';
import { useStore } from '../../store';

export default function MyBids() {
  const { s, setBidStatus, logout } = useStore();
  const router = useRouter();
  return (
    <Screen title="My bids and purchases">
      {s.bids.length === 0 && <Mute>You have no bids yet. Open the Market tab to buy or bid.</Mute>}
      {s.bids.map(b => (
        <Card key={b.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>{b.variety}, {b.kg} kg</Text><Badge text={b.status} />
          </View>
          <Mute>Farmer: {b.farmer}. Your price KES {b.price}/kg, total KES {(b.price * b.kg).toLocaleString()}</Mute>
          {b.status === 'Accepted' && <Text style={{ marginTop: 6 }}>Call the farmer on {b.contact || 'no number given'} to arrange payment and pick-up.</Text>}
          {b.status === 'Pending' && <Btn small ghost label="Withdraw bid" onPress={() => setBidStatus(b.id, 'Withdrawn')} />}
        </Card>
      ))}
      <Btn ghost label="Log out" onPress={async () => { await logout(); router.replace('/'); }} />
    </Screen>
  );
}
