import { create } from 'zustand';
import {
  clearLastOrder as clearStoredOrder,
  loadLastOrder,
  saveLastOrder,
} from '../storage/orderStorage';
import type { PlacedOrder } from '../types';

type OrderState = {
  lastOrder: PlacedOrder | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLastOrder: (order: PlacedOrder) => Promise<void>;
  clearLastOrder: () => Promise<void>;
};

export const useOrderStore = create<OrderState>((set) => ({
  lastOrder: null,
  hydrated: false,

  hydrate: async () => {
    const order = await loadLastOrder();
    set({ lastOrder: order, hydrated: true });
  },

  setLastOrder: async (order) => {
    await saveLastOrder(order);
    set({ lastOrder: order });
  },

  clearLastOrder: async () => {
    await clearStoredOrder();
    set({ lastOrder: null });
  },
}));
