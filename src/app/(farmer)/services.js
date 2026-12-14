import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, Mute, Chips, Btn, Badge } from '../../components/ui';
import { useStore } from '../../store';

export default function Services() {
  const { s, addRequest } = useStore();
  const [src, setSrc] = useState('All');
  const offers = s.offers.filter(o => src === 'All' || o.source === src);
  const mine = s.requests;
  const request = o => addRequest(o.id);
  return (
    <Screen title="Farm services">
      <Chips label="From" options={['All', 'Company', 'Private']} value={src} onChange={setSrc} />
      {offers.length === 0 && <Mute>No services here yet. Try another filter.</Mute>}
      {offers.map(o => (
        <Card key={o.id}>
          <Text style={{ fontWeight: '700' }}>{o.title}</Text>
          <Mute>{o.by}, KES {o.price}</Mute>
          <Btn small label="Request" onPress={() => request(o)} />
        </Card>
      ))}
      <Text style={{ fontWeight: '700', marginVertical: 8 }}>My requests</Text>
      {mine.length === 0 && <Mute>You have not requested any service.</Mute>}
      {mine.map(r => (
        <Card key={r.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text>{r.title} ({r.provider})</Text><Badge text={r.status} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}
