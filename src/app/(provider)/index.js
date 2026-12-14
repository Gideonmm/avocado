import React, { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, H, Mute, Field, Btn } from '../../components/ui';
import { useStore } from '../../store';

export default function MyServices() {
  const { s, logout, addOffer } = useStore();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const mine = s.offers.filter(o => o.mine);
  const add = async () => { if (!title.trim() || !Number(price)) return;
    if (await addOffer({ title: title.trim(), price: Number(price) })) { setTitle(''); setPrice(''); } };
  return (
    <Screen title={`Hello, ${s.name}`}>
      <Card><H>Add a service</H>
        <Field label="Service (transport, farm inputs, spraying...)" value={title} onChangeText={setTitle} />
        <Field label="Your price (KES)" value={price} onChangeText={setPrice} keyboardType="numeric" />
        <Btn label="Publish service" onPress={add} />
      </Card>
      {mine.length === 0 && <Mute>You have not published any service yet.</Mute>}
      {mine.map(o => <Card key={o.id}><Text style={{ fontWeight: '700' }}>{o.title}</Text><Mute>KES {o.price}</Mute></Card>)}
      <Btn ghost label="Log out" onPress={async () => { await logout(); router.replace('/'); }} />
    </Screen>
  );
}
