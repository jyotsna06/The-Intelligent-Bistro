const { getItemById } = require('../data/menu');

const TAX_RATE = 0.08;
const orders = [];
let orderSeq = 1041;

/**
 * @param {{ itemId: string; quantity: number; variantId?: string }[]} lineInputs
 */
function createOrder(lineInputs) {
  if (!Array.isArray(lineInputs) || lineInputs.length === 0) {
    const err = new Error('Cart is empty');
    err.status = 400;
    throw err;
  }

  const lines = [];
  for (const input of lineInputs) {
    const qty = Math.max(1, Math.floor(Number(input.quantity) || 1));
    const item = getItemById(input.itemId);
    if (!item) {
      const err = new Error(`Unknown menu item: ${input.itemId}`);
      err.status = 400;
      throw err;
    }

    let variantId = input.variantId;
    let variantLabel;
    if (item.variants?.length) {
      const variant = item.variants.find((v) => v.id === variantId) ?? item.variants[0];
      variantId = variant.id;
      variantLabel = variant.label;
    } else {
      variantId = undefined;
    }

    const variant = item.variants?.find((v) => v.id === variantId);
    const unitPrice = item.price + (variant?.priceModifier ?? 0);
    const lineTotal = Math.round(unitPrice * qty * 100) / 100;

    lines.push({
      itemId: item.id,
      name: item.name,
      quantity: qty,
      unitPrice,
      variantId,
      variantLabel,
      lineTotal,
    });
  }

  const subtotal = Math.round(lines.reduce((sum, l) => sum + l.lineTotal, 0) * 100) / 100;
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const estimatedReadyMinutes = Math.min(25, 12 + Math.ceil(itemCount / 2));

  orderSeq += 1;
  const order = {
    orderId: `B-${orderSeq}`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    lines,
    subtotal,
    tax,
    taxRate: TAX_RATE,
    total,
    estimatedReadyMinutes,
  };

  orders.push(order);
  return order;
}

function getOrderById(orderId) {
  return orders.find((o) => o.orderId === orderId) ?? null;
}

function listOrders() {
  return [...orders].reverse();
}

module.exports = {
  createOrder,
  getOrderById,
  listOrders,
  TAX_RATE,
};
