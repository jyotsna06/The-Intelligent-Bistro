import { create } from 'zustand';
import type { CartAction, CartLine, MenuItem } from '../types';

function lineKey(itemId: string, variantId?: string) {
  return variantId ? `${itemId}:${variantId}` : itemId;
}

function unitPrice(item: MenuItem, variantId?: string): number {
  const variant = item.variants?.find((v) => v.id === variantId);
  return item.price + (variant?.priceModifier ?? 0);
}

type CartState = {
  lines: CartLine[];
  menuById: Record<string, MenuItem>;
  setMenu: (items: MenuItem[]) => void;
  addItem: (itemId: string, quantity?: number, variantId?: string) => void;
  removeLine: (lineId: string) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  applyActions: (actions: CartAction[]) => void;
  subtotal: () => number;
  itemCount: () => number;
};

let lineCounter = 0;

export const useCartStore = create<CartState>((set, get) => ({
  lines: [],
  menuById: {},

  setMenu: (items) => {
    const menuById = Object.fromEntries(items.map((i) => [i.id, i]));
    set({ menuById });
  },

  addItem: (itemId, quantity = 1, variantId) => {
    const item = get().menuById[itemId];
    if (!item) return;

    const key = lineKey(itemId, variantId);
    const existing = get().lines.find(
      (l) => lineKey(l.itemId, l.variantId) === key
    );

    if (existing) {
      get().updateQuantity(existing.lineId, existing.quantity + quantity);
      return;
    }

    const variant = item.variants?.find((v) => v.id === variantId);
    const line: CartLine = {
      lineId: `line-${++lineCounter}`,
      itemId,
      name: item.name,
      quantity,
      unitPrice: unitPrice(item, variantId),
      variantId,
      variantLabel: variant?.label,
    };

    set({ lines: [...get().lines, line] });
  },

  removeLine: (lineId) => {
    set({ lines: get().lines.filter((l) => l.lineId !== lineId) });
  },

  updateQuantity: (lineId, quantity) => {
    if (quantity <= 0) {
      get().removeLine(lineId);
      return;
    }
    set({
      lines: get().lines.map((l) =>
        l.lineId === lineId ? { ...l, quantity } : l
      ),
    });
  },

  clearCart: () => set({ lines: [] }),

  applyActions: (actions) => {
    for (const action of actions) {
      switch (action.type) {
        case 'ADD':
          if (action.itemId) {
            get().addItem(action.itemId, action.quantity ?? 1, action.variantId);
          }
          break;
        case 'REMOVE':
          if (action.lineId) {
            get().removeLine(action.lineId);
          } else if (action.itemId) {
            const key = lineKey(action.itemId, action.variantId);
            const line = get().lines.find(
              (l) => lineKey(l.itemId, l.variantId) === key
            );
            if (line) {
              const qty = action.quantity ?? line.quantity;
              get().updateQuantity(line.lineId, line.quantity - qty);
            }
          }
          break;
        case 'UPDATE':
          if (action.lineId && action.quantity != null) {
            get().updateQuantity(action.lineId, action.quantity);
          } else if (action.itemId && action.quantity != null) {
            const key = lineKey(action.itemId, action.variantId);
            const line = get().lines.find(
              (l) => lineKey(l.itemId, l.variantId) === key
            );
            if (line) get().updateQuantity(line.lineId, action.quantity);
          }
          break;
        case 'CLEAR':
          get().clearCart();
          break;
        default:
          break;
      }
    }
  },

  subtotal: () =>
    get().lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),

  itemCount: () => get().lines.reduce((sum, l) => sum + l.quantity, 0),
}));
