import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Screen, Card, H, Mute, Field, Btn, Badge } from '../../components/ui';
import { useStore } from '../../store';

const NEXT = { Pending: 'Accepted', Accepted: 'Done' };

export default function CompanyServices() {
  const { s, addOffer, setRequestStatus } = useStore();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const mine = s.offers.filter(o => o.mine);
  const add = async () => {
    if (!title.trim() || !Number(price)) return;
    if (await addOffer({ title: title.trim(), price: Number(price) })) { setTitle(''); setPrice(''); }
  };
  return (
    <Screen title="Company services">
      <Card><H>Publish a service</H>
        <Field label="Service (pruning, harvesting, inputs...)" value={title} onChangeText={setTitle} />
        <Field label="Price (KES)" value={price} onChangeText={setPrice} keyboardType="numeric" />
        <Btn label="Publish service" onPress={add} />
      </Card>
      {mine.length === 0 && <Mute>No company services yet. Farmers will see what you publish here.</Mute>}
      {mine.map(o => <Card key={o.id}><Text style={{ fontWeight: '700' }}>{o.title}</Text><Mute>KES {o.price}</Mute></Card>)}
      <Text style={{ fontWeight: '700', marginVertical: 8 }}>Farmer requests</Text>
      {s.requests.length === 0 && <Mute>No requests yet.</Mute>}
      {s.requests.map(r => (
        <Card key={r.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>{r.title} for {r.farmer}</Text><Badge text={r.status} />
          </View>
          {NEXT[r.status] && <Btn small label={`Mark ${NEXT[r.status]}`} onPress={() => setRequestStatus(r.id, NEXT[r.status])} />}
        </Card>
      ))}
    </Screen>
  );
}
