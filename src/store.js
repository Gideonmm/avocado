import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

const KEY = 'avocado_token';
const empty = { role: null, name: '', buyerType: '', verified: false, buyers: [], bids: [], prices: {}, farmers: [], points: [], listings: [], offers: [], requests: [] };
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [s, setS] = useState(empty);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(async t => {
    const d = await api('/state/', { token: t });
    setS({ ...empty, ...d });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem(KEY);
        if (t) { await load(t); setToken(t); }
      } catch (e) {
        if (e.status === 401) await AsyncStorage.removeItem(KEY);
      } finally { setReady(true); }
    })();
  }, [load]);

  // auth
  const authenticate = async (path, body) => {
    const { token: t } = await api(path, { method: 'POST', body });
    await AsyncStorage.setItem(KEY, t);
    await load(t);
    setToken(t);
  };
  const login = (username, password) => authenticate('/auth/login/', { username, password });
  const register = body => authenticate('/auth/register/', body);
  const logout = async () => { await AsyncStorage.removeItem(KEY); setToken(null); setS(empty); };

  // every action: call the API, then reload state; show errors in an alert
  const run = fn => async (...a) => {
    try { await fn(...a); await load(token); return true; }
    catch (e) {
      if (e.status === 401) return logout();
      Alert.alert('Something went wrong', e.message); return false;
    }
  };
  const send = (path, method, body) => api(path, { method, body, token });

  const actions = {
    savePrices: run(p => send('/prices/', 'PUT', p)),
    addFarmer: run(f => send('/farmers/', 'POST', f)),
    addPoint: run(p => send('/points/', 'POST', p)),
    addListing: run(l => send('/listings/', 'POST', l)),
    setListingStatus: run((id, status) => send(`/listings/${id}/status/`, 'PATCH', { status })),
    addOffer: run(o => send('/offers/', 'POST', o)),
    addRequest: run(offerId => send('/requests/', 'POST', { offerId })),
    setBuyerVerified: run((id, verified) => send(`/buyers/${id}/`, 'PATCH', { verified })),
    placeBid: run((id, price) => send(`/listings/${id}/bids/`, 'POST', { price })),
    buyNow: run(id => send(`/listings/${id}/bids/`, 'POST', { buy: true })),
    setBidStatus: run((id, status) => send(`/bids/${id}/`, 'PATCH', { status })),
    setRequestStatus: run((id, status) => send(`/requests/${id}/status/`, 'PATCH', { status })),
  };

  return <Ctx.Provider value={{ s, ready, loggedIn: !!token, login, register, logout, refresh: () => load(token), ...actions }}>{children}</Ctx.Provider>;
}
