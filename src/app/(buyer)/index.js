import React, { useState } from 'react';
import { View, Text, Alert } from 'react-native';
import { Screen, Card, Mute, Field, Btn } from '../../components/ui';
import { useStore } from '../../store';

function Item({ l }) {
  const { s, placeBid, buyNow } = useStore();
  const [price, setPrice] = useState(l.myBid ? String(l.myBid) : '');
  const confirmBuy = () => Alert.alert('Buy now?', `${l.kg} kg of ${l.variety} at KES ${l.ask}/kg, total KES ${(l.ask * l.kg).toLocaleString()}.`,
    [{ text: 'Cancel', style: 'cancel' }, { text: 'Buy', onPress: () => buyNow(l.id) }]);
  return (
    <Card>
      <Text style={{ fontWeight: '700', fontSize: 16 }}>{l.variety}, {l.kg} kg</Text>
      <Mute>Farmer: {l.farmer}</Mute>
      <Text style={{ marginVertical: 6 }}>Asking KES {l.ask}/kg, total KES {(l.ask * l.kg).toLocaleString()}</Text>
      {!s.verified ? null : <Btn label={`Buy at KES ${l.ask}/kg`} onPress={confirmBuy} />}
      {!s.verified ? null : l.allowBids ? <>
        <Field label={l.myBid ? 'Your bid (KES per kg), tap to change' : 'Your bid (KES per kg)'} value={price}
          onChangeText={setPrice} keyboardType="numeric" />
        <Btn ghost label={l.myBid ? 'Update bid' : 'Place bid'} onPress={() => Number(price) && placeBid(l.id, Number(price))} />
      </> : <Mute>This farmer accepts the asking price only.</Mute>}
    </Card>
  );
}

export default function Market() {
  const { s } = useStore();
  return (
    <Screen title={`${s.buyerType === 'foreign' ? 'Foreign' : 'Local'} buyer market`}>
      {!s.verified && <Card style={{ backgroundColor: '#FEF3C7', borderColor: '#B45309' }}><Mute>Your account is waiting for approval by the company. You can browse the produce, but you cannot buy or bid until you are approved.</Mute></Card>}
      {s.listings.length === 0 && <Mute>No produce for sale right now. Pull back later, farmers add new listings daily.</Mute>}
      {s.listings.map(l => <Item key={l.id} l={l} />)}
    </Screen>
  );
}
