import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card, H, Mute, Badge, Btn } from '../../components/ui';
import { useStore } from '../../store';
import { C } from '../../theme';

export default function FarmerHome() {
  const { s, logout, setBidStatus } = useStore();
  const router = useRouter();
  const mine = s.listings;
  const kg = mine.reduce((a, l) => a + Number(l.kg), 0);
  return (
    <Screen title={`Hello, ${s.name}`}>
      <Card style={{ backgroundColor: C.green, borderColor: C.green }}>
        <Text style={{ color: '#fff', fontWeight: '700', marginBottom: 6 }}>Company price per kg</Text>
        {Object.entries(s.prices).map(([k, v]) => (
          <Text key={k} style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{k}: KES {v}</Text>
        ))}
      </Card>
      <Card><H>Your produce</H><Mute>{mine.length} listings, {kg} kg in total</Mute></Card>
      {mine.length === 0 && <Mute>No produce listed yet. Open the Sell tab to add your first listing.</Mute>}
      {mine.map(l => (
        <Card key={l.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>{l.variety}, {l.kg} kg</Text><Badge text={l.status} />
          </View>
          <Mute>Sell to: {l.sell}{l.ask ? `, your price KES ${l.ask}/kg${l.allowBids ? ', bids allowed' : ', fixed price'}` : ''}</Mute>
          <Mute>Transport: {l.transport}{l.point ? ` (${l.point})` : ''}</Mute>
          {l.status === 'Sold' && <Text style={{ color: C.green, fontWeight: '700', marginTop: 6 }}>
            Sold to {l.soldTo} at KES {l.soldPrice}/kg, total KES {(l.soldPrice * l.kg).toLocaleString()}</Text>}
          {(l.bids || []).length > 0 && <Text style={{ fontWeight: '700', marginTop: 8 }}>Bids</Text>}
          {(l.bids || []).map(b => (
            <View key={b.id} style={{ borderTopWidth: 1, borderColor: C.line, paddingTop: 8, marginTop: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text>{b.buyer}: KES {b.price}/kg</Text><Badge text={b.status} />
              </View>
              {b.status === 'Accepted' && <Mute>Call the buyer on {b.contact || 'no number given'} to arrange payment and delivery.</Mute>}
              {b.status === 'Pending' && l.status === 'Open' && <>
                <Btn small label="Accept bid" onPress={() => setBidStatus(b.id, 'Accepted')} />
                <Btn small ghost label="Reject" onPress={() => setBidStatus(b.id, 'Rejected')} />
              </>}
            </View>
          ))}
        </Card>
      ))}
      <Btn ghost label="Log out" onPress={async () => { await logout(); router.replace('/'); }} />
    </Screen>
  );
}
