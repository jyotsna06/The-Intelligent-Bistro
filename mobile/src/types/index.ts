export type MenuVariant = {
  id: string;
  label: string;
  priceModifier: number;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  imageUrl?: string;
  variants?: MenuVariant[];
};

export type CartActionType =
  | 'ADD'
  | 'REMOVE'
  | 'UPDATE'
  | 'CLEAR'
  | 'VIEW_CART'
  | 'VIEW_MENU'
  | 'UNKNOWN';

export type CartAction = {
  type: CartActionType;
  itemId?: string;
  quantity?: number;
  variantId?: string;
  lineId?: string;
};

export type CartLine = {
  lineId: string;
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  variantId?: string;
  variantLabel?: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
};

export type OrderLine = {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  variantId?: string;
  variantLabel?: string;
  lineTotal: number;
};

export type PlacedOrder = {
  orderId: string;
  status: 'confirmed' | 'preparing' | 'ready';
  createdAt: string;
  lines: OrderLine[];
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  estimatedReadyMinutes: number;
};

export type PlaceOrderLineInput = {
  itemId: string;
  quantity: number;
  variantId?: string;
};
