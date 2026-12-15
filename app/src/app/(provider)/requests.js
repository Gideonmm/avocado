import React from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, Mute, Btn, Badge } from '../../components/ui';
import { useStore } from '../../store';

const NEXT = { Pending: 'Accepted', Accepted: 'Done' };

export default function Requests() {
  const { s, setRequestStatus } = useStore();
  const mine = s.requests;
  const move = (id, status) => setRequestStatus(id, status);
  return (
    <Screen title="Farmer requests">
      {mine.length === 0 && <Mute>No requests yet. Farmers will appear here when they book your services.</Mute>}
      {mine.map(r => (
        <Card key={r.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>{r.title} for {r.farmer}</Text><Badge text={r.status} />
          </View>
          {NEXT[r.status] && <Btn small label={`Mark ${NEXT[r.status]}`} onPress={() => move(r.id, NEXT[r.status])} />}
        </Card>
      ))}
    </Screen>
  );
}
