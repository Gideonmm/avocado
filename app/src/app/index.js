import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Redirect } from 'expo-router';
import { Screen, Field, Chips, Btn, Mute } from '../components/ui';
import { useStore } from '../store';
import { C } from '../theme';

const PATH = { farmer: '/(farmer)', company: '/(company)', provider: '/(provider)', buyer: '/(buyer)' };
const ROLE_LABEL = { Farmer: 'farmer', 'Service provider': 'provider', Company: 'company', Buyer: 'buyer' };

export default function Welcome() {
  const { s, ready, loggedIn, login, register } = useStore();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ username: '', password: '', name: '', phone: '', code: '' });
  const [role, setRole] = useState('Farmer');
  const [btype, setBtype] = useState('Local');
  const [busy, setBusy] = useState(false);
  if (!ready) return null;
  if (loggedIn && PATH[s.role]) return <Redirect href={PATH[s.role]} />;

  const set = k => v => setF({ ...f, [k]: v });
  const submit = async () => {
    setBusy(true);
    try {
      if (mode === 'login') await login(f.username, f.password);
      else await register({ ...f, role: ROLE_LABEL[role], buyer_type: btype.toLowerCase() });
    } catch (e) { Alert.alert(mode === 'login' ? 'Could not log in' : 'Could not create account', e.message); }
    setBusy(false);
  };
  return (
    <Screen>
      <View style={{ marginTop: 40, marginBottom: 20 }}>
        <Text style={{ fontSize: 30, fontWeight: '800', color: C.dark }}>Avocado Manager</Text>
        <Mute>Farmers, buyers and service providers in one place.</Mute>
      </View>
      <Chips label="" options={['Log in', 'Create account']} value={mode === 'login' ? 'Log in' : 'Create account'}
        onChange={v => setMode(v === 'Log in' ? 'login' : 'register')} />
      <Field label="Username" value={f.username} onChangeText={set('username')} autoCapitalize="none" />
      <Field label="Password" value={f.password} onChangeText={set('password')} secureTextEntry />
      {mode === 'register' && (
        <>
          <Field label="Your name" value={f.name} onChangeText={set('name')} />
          <Field label="Phone" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
          <Chips label="I am a" options={['Farmer', 'Buyer', 'Service provider', 'Company']} value={role} onChange={setRole} />
          {role === 'Buyer' && <Chips label="Buyer type" options={['Local', 'Foreign']} value={btype} onChange={setBtype} />}
          {role === 'Company' && <Field label="Company code" value={f.code} onChangeText={set('code')} autoCapitalize="none" />}
        </>
      )}
      <Btn label={busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'} onPress={busy ? () => {} : submit} />
    </Screen>
  );
}
