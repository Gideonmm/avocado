export const API = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.100:8000/api';

export async function api(path, { method = 'GET', body, token } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 70000);
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Cannot reach the server at ${API}. Check your internet and that the address is right. If the server was idle, wait a minute and try again.`);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    const msg = data?.detail || (Array.isArray(data) ? data[0] : null) ||
      (data && typeof data === 'object' ? Object.values(data).flat()[0] : null);
    const err = new Error(typeof msg === 'string' ? msg : `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}