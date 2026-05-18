import type { CartLine, PlacedOrder } from '../types';

const TAX_RATE = 0.08;

export function buildLocalOrder(lines: CartLine[]): PlacedOrder {
  const orderLines = lines.map((line) => ({
    itemId: line.itemId,
    name: line.name,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    variantId: line.variantId,
    variantLabel: line.variantLabel,
    lineTotal: Math.round(line.unitPrice * line.quantity * 100) / 100,
  }));

  const subtotal = Math.round(orderLines.reduce((sum, l) => sum + l.lineTotal, 0) * 100) / 100;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const itemCount = orderLines.reduce((sum, l) => sum + l.quantity, 0);

  return {
    orderId: `B-${String(Date.now()).slice(-4)}`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    lines: orderLines,
    subtotal,
    tax,
    taxRate: TAX_RATE,
    total,
    estimatedReadyMinutes: Math.min(25, 12 + Math.ceil(itemCount / 2)),
  };
}
