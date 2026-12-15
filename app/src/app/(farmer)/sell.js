import React, { useState } from 'react';
import { Alert } from 'react-native';
import { Screen, Card, H, Mute, Field, Chips, Btn } from '../../components/ui';
import { useStore } from '../../store';

export default function Sell() {
  const { s, addListing } = useStore();
  const [variety, setVariety] = useState(Object.keys(s.prices)[0] || 'Hass');
  const [kg, setKg] = useState('');
  const [sell, setSell] = useState('Company');
  const [transport, setTransport] = useState('Company pick-up');
  const [point, setPoint] = useState(s.points[0]?.name || '');
  const [ask, setAsk] = useState('');
  const [bids, setBids] = useState('Yes');
  const self = transport === 'Self delivery';
  const toCompany = sell === 'Company';
  const est = toCompany ? Number(kg || 0) * (s.prices[variety] || 0) : Number(kg || 0) * Number(ask || 0);

  const save = async () => {
    if (!Number(kg)) return Alert.alert('Add the quantity', 'Enter how many kg you are selling.');
    if (!toCompany && !Number(ask)) return Alert.alert('Add your price', 'Enter your asking price per kg.');
    if (await addListing({ variety, kg: Number(kg), sell, transport, point: self ? point : '',
      ask_price: toCompany ? undefined : Number(ask), allow_bids: bids === 'Yes' })) {
      setKg(''); setAsk('');
      Alert.alert('Listed', toCompany ? 'Your produce was sent for approval.' : 'Buyers can now see your produce.');
    }
  };
  return (
    <Screen title="Sell avocados">
      <Card>
        <Chips label="Variety" options={Object.keys(s.prices)} value={variety} onChange={setVariety} />
        <Field label="Quantity (kg)" value={kg} onChangeText={setKg} keyboardType="numeric" placeholder="e.g. 500" />
        <Chips label="Sell to" options={['Company', 'Local buyers', 'Foreign buyers']} value={sell} onChange={setSell} />
        {!toCompany && <>
          <Field label="Your asking price (KES per kg)" value={ask} onChangeText={setAsk} keyboardType="numeric" />
          <Chips label="Can buyers bid?" options={['Yes', 'No']} value={bids} onChange={setBids} />
        </>}
        <Chips label="Transport" options={['Company pick-up', 'Self delivery']} value={transport} onChange={setTransport} />
        {self && <Chips label="Drop-off point" options={s.points.map(p => p.name)} value={point} onChange={setPoint} />}
        {est > 0 && <H>{toCompany ? 'Estimated value' : 'Value at your price'}: KES {est.toLocaleString()}</H>}
        {toCompany && <Mute>The company sets this price. You can sell to local or foreign buyers to set your own.</Mute>}
        <Btn label="List produce" onPress={save} />
      </Card>
    </Screen>
  );
}
