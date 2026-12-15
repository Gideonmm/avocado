import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Screen, Card, H, Mute, Field, Btn, Badge } from '../../components/ui';
import { useStore } from '../../store';

export default function Network() {
  const { s, addFarmer: saveFarmer, addPoint: savePoint, setBuyerVerified } = useStore();
  const [f, setF] = useState({ name: '', phone: '', place: '' });
  const [p, setP] = useState({ name: '', place: '' });
  const addFarmer = async () => { if (!f.name.trim()) return;
    if (await saveFarmer(f)) setF({ name: '', phone: '', place: '' }); };
  const addPoint = async () => { if (!p.name.trim()) return;
    if (await savePoint(p)) setP({ name: '', place: '' }); };
  return (
    <Screen title="Farmers and points">
      <Card><H>Buyers</H>
        {s.buyers.length === 0 && <Mute>No buyers have registered yet.</Mute>}
        {s.buyers.map(b => (
          <View key={b.id} style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700' }}>{b.name} ({b.type})</Text><Badge text={b.verified ? 'Accepted' : 'Pending'} />
            </View>
            <Mute>{b.phone}</Mute>
            <Btn small ghost={b.verified} label={b.verified ? 'Revoke approval' : 'Approve buyer'} onPress={() => setBuyerVerified(b.id, !b.verified)} />
          </View>
        ))}
      </Card>
      <Card><H>Add farmer</H>
        <Field label="Name" value={f.name} onChangeText={v => setF({ ...f, name: v })} />
        <Field label="Phone" value={f.phone} keyboardType="phone-pad" onChangeText={v => setF({ ...f, phone: v })} />
        <Field label="Location" value={f.place} onChangeText={v => setF({ ...f, place: v })} />
        <Btn label="Save farmer" onPress={addFarmer} />
      </Card>
      {s.farmers.length === 0 && <Mute>No farmers registered yet.</Mute>}
      {s.farmers.map(x => <Card key={x.id}><Text style={{ fontWeight: '700' }}>{x.name}</Text><Mute>{x.phone} {x.place}</Mute></Card>)}
      <Card><H>Add drop-off / pick-up point</H>
        <Field label="Name" value={p.name} onChangeText={v => setP({ ...p, name: v })} />
        <Field label="Place" value={p.place} onChangeText={v => setP({ ...p, place: v })} />
        <Btn label="Save point" onPress={addPoint} />
      </Card>
      {s.points.map(x => <Card key={x.id}><Text style={{ fontWeight: '700' }}>{x.name}</Text><Mute>{x.place}</Mute></Card>)}
    </Screen>
  );
}
