import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { CartAction, CartLine, MenuItem, PlaceOrderLineInput, PlacedOrder } from '../types';

const API_PORT = 3001;

/** IP of the dev machine running Metro (e.g. 192.168.1.56 from Expo QR URL). */
function getDevMachineHost(): string | null {
  const raw =
    Constants.expoConfig?.hostUri ??
    (Constants.expoGoConfig as { debuggerHost?: string } | null)?.debuggerHost;

  if (!raw) return null;

  const host = raw.split(':')[0]?.trim();
  if (!host || host === 'localhost' || host === '127.0.0.1') return null;
  return host;
}

function getApiBaseUrl(): string {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/$/, '');

  const devHost = getDevMachineHost();
  if (devHost) {
    return `http://${devHost}:${API_PORT}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}`;
  }

  if (Platform.OS === 'ios') {
    return `http://127.0.0.1:${API_PORT}`;
  }

  return `http://localhost:${API_PORT}`;
}

export const API_BASE_URL = getApiBaseUrl();

export async function fetchMenu(): Promise<MenuItem[]> {
  const res = await fetch(`${API_BASE_URL}/api/menu`);
  if (!res.ok) throw new Error('Failed to load menu');
  const data = await res.json();
  return data.items as MenuItem[];
}

export async function sendChatMessage(
  message: string,
  cart: CartLine[]
): Promise<{ message: string; actions: CartAction[] }> {
  const res = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, cart }),
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
}

export async function transcribeAudio(uri: string): Promise<string> {
  const form = new FormData();
  const name = uri.split('/').pop() || 'recording.m4a';
  const type = name.endsWith('.wav') ? 'audio/wav' : 'audio/m4a';

  form.append('audio', {
    uri,
    name,
    type,
  } as unknown as Blob);

  const res = await fetch(`${API_BASE_URL}/api/transcribe`, {
    method: 'POST',
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Transcription failed');
  }
  return (data.text as string) || '';
}

export async function placeOrder(lines: PlaceOrderLineInput[]): Promise<PlacedOrder> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    const res = await fetch(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        res.status === 404
          ? 'Order API not found — restart the backend (npm start in backend/)'
          : data.error || 'Failed to place order';
      throw new Error(msg);
    }
    return data.order as PlacedOrder;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchOrder(orderId: string): Promise<PlacedOrder> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(orderId)}`);
  if (!res.ok) throw new Error('Order not found');
  const data = await res.json();
  return data.order as PlacedOrder;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}
