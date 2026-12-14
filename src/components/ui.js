import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../theme';

export const Screen = ({ title, children }) => (
  <SafeAreaView style={st.screen} edges={['top']}>
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {title ? <Text style={st.title}>{title}</Text> : null}
      {children}
    </ScrollView>
  </SafeAreaView>
);
export const Card = ({ children, style }) => <View style={[st.card, style]}>{children}</View>;
export const H = ({ children }) => <Text style={st.h}>{children}</Text>;
export const Mute = ({ children }) => <Text style={{ color: C.mute, fontSize: 13 }}>{children}</Text>;
export const Btn = ({ label, onPress, ghost, small }) => (
  <TouchableOpacity onPress={onPress} style={[st.btn, ghost && st.ghost, small && { paddingVertical: 8 }]}>
    <Text style={[st.btnT, ghost && { color: C.green }]}>{label}</Text>
  </TouchableOpacity>
);
export const Field = ({ label, ...p }) => (
  <View style={{ marginBottom: 10 }}>
    <Text style={st.label}>{label}</Text>
    <TextInput {...p} style={st.input} placeholderTextColor="#9CA3AF" />
  </View>
);
export const Chips = ({ label, options, value, onChange }) => (
  <View style={{ marginBottom: 10 }}>
    <Text style={st.label}>{label}</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map(o => (
        <TouchableOpacity key={o} onPress={() => onChange(o)} style={[st.chip, value === o && st.chipOn]}>
          <Text style={{ color: value === o ? '#fff' : C.green, fontWeight: '600' }}>{o}</Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);
export const Badge = ({ text }) => {
  const color = ['Collected', 'Done', 'Sold', 'Accepted'].includes(text) ? C.green : ['Rejected', 'Withdrawn'].includes(text) ? C.red : C.amber;
  return <Text style={[st.badge, { color, borderColor: color }]}>{text}</Text>;
};
export const tabOpts = (icon) => ({ tabBarIcon: ({ color, size }) => {
  const { Ionicons } = require('@expo/vector-icons');
  return <Ionicons name={icon} size={size} color={color} />;
} });

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  title: { fontSize: 24, fontWeight: '800', color: C.dark, marginBottom: 14 },
  h: { fontSize: 16, fontWeight: '700', color: C.dark, marginBottom: 8 },
  card: { backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 14, marginBottom: 12 },
  btn: { backgroundColor: C.green, borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  ghost: { backgroundColor: C.light },
  btnT: { color: '#fff', fontWeight: '700' },
  label: { color: C.mute, fontSize: 12, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.text, backgroundColor: '#fff' },
  chip: { borderWidth: 1, borderColor: C.green, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  chipOn: { backgroundColor: C.green },
  badge: { fontSize: 12, fontWeight: '700', borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
});
