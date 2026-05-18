import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PlacedOrder } from '../types';

const LAST_ORDER_KEY = '@bistro/last-order';

export async function saveLastOrder(order: PlacedOrder): Promise<void> {
  await AsyncStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
}

export async function loadLastOrder(): Promise<PlacedOrder | null> {
  const raw = await AsyncStorage.getItem(LAST_ORDER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PlacedOrder;
  } catch {
    return null;
  }
}

export async function clearLastOrder(): Promise<void> {
  await AsyncStorage.removeItem(LAST_ORDER_KEY);
}
