import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, H, Mute, Field, Btn, Badge } from '../../components/ui';
import { useStore } from '../../store';

const NEXT = { Pending: 'Approved', Approved: 'Collected' };

export default function Dashboard() {
  const { s, logout, savePrices: savePricesApi, setListingStatus } = useStore();
  const router = useRouter();
  const [draft, setDraft] = useState(Object.fromEntries(Object.entries(s.prices).map(([k, v]) => [k, String(v)])));
  const savePrices = () => savePricesApi(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Number(v) || s.prices[k]])));
  const advance = (id, status) => setListingStatus(id, status);
  const mine = s.listings.filter(l => l.sell === 'Company');
  const kg = mine.filter(l => l.status !== 'Rejected').reduce((a, l) => a + l.kg, 0);
  return (
    <Screen title="Company dashboard">
      <Card><H>Set prices (KES per kg)</H>
        {Object.keys(draft).map(k => (
          <Field key={k} label={k} value={draft[k]} keyboardType="numeric"
            onChangeText={v => setDraft(d => ({ ...d, [k]: v }))} />
        ))}
        <Btn label="Save prices" onPress={savePrices} />
      </Card>
      <Card><H>Incoming produce</H><Mute>{mine.length} listings, {kg} kg expected</Mute></Card>
      {mine.length === 0 && <Mute>No farmer has sold to the company yet.</Mute>}
      {mine.map(l => (
        <Card key={l.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>{l.farmer}: {l.variety}, {l.kg} kg</Text><Badge text={l.status} />
          </View>
          <Mute>{l.transport}{l.point ? ` (${l.point})` : ''}</Mute>
          {NEXT[l.status] && <Btn small label={`Mark ${NEXT[l.status]}`} onPress={() => advance(l.id, NEXT[l.status])} />}
          {l.status === 'Pending' && <Btn small ghost label="Reject" onPress={() => advance(l.id, 'Rejected')} />}
        </Card>
      ))}
      <Btn ghost label="Log out" onPress={async () => { await logout(); router.replace('/'); }} />
    </Screen>
  );
}
