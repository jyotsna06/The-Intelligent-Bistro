const { getMenu, getItemById, findItemsByQuery } = require('../data/menu');
const {
  getAnthropicClient,
  getAnthropicModel,
  extractText,
  parseJsonFromText,
} = require('./anthropicClient');

const WORD_NUMBERS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  a: 1,
  an: 1,
};

/**
 * @typedef {'ADD'|'REMOVE'|'UPDATE'|'CLEAR'|'VIEW_CART'|'VIEW_MENU'|'UNKNOWN'} ActionType
 * @typedef {{ type: ActionType; itemId?: string; quantity?: number; variantId?: string; lineId?: string }} CartAction
 */

function parseQuantity(text) {
  const match = text.match(/\b(\d+)\b/);
  if (match) return Math.max(1, parseInt(match[1], 10));
  for (const [word, num] of Object.entries(WORD_NUMBERS)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(text)) return num;
  }
  return 1;
}

function parseVariant(text, item) {
  if (!item.variants?.length) return undefined;
  const lower = text.toLowerCase();
  for (const variant of item.variants) {
    if (
      lower.includes(variant.id) ||
      lower.includes(variant.label.toLowerCase())
    ) {
      return variant.id;
    }
  }
  if (/\blarge\b/i.test(text)) {
    const large = item.variants.find((v) => /large/i.test(v.label));
    if (large) return large.id;
  }
  if (/\bsmall\b/i.test(text)) {
    const small = item.variants.find((v) => /small/i.test(v.label));
    if (small) return small.id;
  }
  return item.variants[0]?.id;
}

function parseWithRules(message) {
  const text = message.trim();
  const lower = text.toLowerCase();

  if (!text) {
    return { actions: [{ type: 'UNKNOWN' }], message: 'How can I help with your order?' };
  }

  if (/\b(clear|empty)\b.*\b(cart|order)\b/i.test(lower) || /\bstart over\b/i.test(lower)) {
    return {
      actions: [{ type: 'CLEAR' }],
      message: 'Your cart has been cleared. What would you like to order?',
    };
  }

  if (/\b(show|view|what'?s in)\b.*\b(cart|order)\b/i.test(lower) || lower === 'cart') {
    return {
      actions: [{ type: 'VIEW_CART' }],
      message: "Here's what's in your cart.",
    };
  }

  if (/\b(menu|what do you have|what can i order|recommend)\b/i.test(lower)) {
    return {
      actions: [{ type: 'VIEW_MENU' }],
      message: 'Browse our menu — tap any item to add it, or tell me what you’d like.',
    };
  }

  const isRemove = /\b(remove|delete|take off|drop)\b/i.test(lower);
  const isUpdate = /\b(change|update|set|make it)\b.*\bto\b/i.test(lower) || /\bquantity\b/i.test(lower);

  let actionType = 'ADD';
  if (isRemove) actionType = 'REMOVE';
  else if (isUpdate) actionType = 'UPDATE';

  const menu = getMenu();
  const actions = [];
  const segments = lower
    .replace(/\b(and|also|plus|with)\b/gi, ',')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const searchSegments = segments.length > 1 ? segments : [lower];

  for (let segment of searchSegments) {
    segment = segment
      .replace(/\b(add|order|get|i want|i'd like|please|give me|remove|delete|update)\b/gi, '')
      .replace(/\b(two|three|four|five|\d+)\b/gi, '')
      .trim();

    if (!segment || segment.length < 2) continue;

    const matches = findItemsByQuery(segment);
    const item = matches[0];
    if (!item) continue;

    const qty = parseQuantity(
      searchSegments.length > 1
        ? segments[searchSegments.indexOf(segment)] || text
        : text
    );
    const variantId = parseVariant(text, item);

    actions.push({
      type: actionType,
      itemId: item.id,
      quantity: qty,
      ...(variantId ? { variantId } : {}),
    });
  }

  if (actions.length === 0) {
    const fuzzy = findItemsByQuery(lower.replace(/[^a-z0-9\s]/g, ' '));
    if (fuzzy[0] && /\b(add|order|want|get)\b/i.test(lower)) {
      const item = fuzzy[0];
      actions.push({
        type: actionType,
        itemId: item.id,
        quantity: parseQuantity(text),
        ...(parseVariant(text, item) ? { variantId: parseVariant(text, item) } : {}),
      });
    }
  }

  if (actions.length === 0) {
    return {
      actions: [{ type: 'UNKNOWN' }],
      message:
        "I couldn't match that to our menu. Try something like “Add two spicy chicken sandwiches and a large water.”",
    };
  }

  const lines = actions.map((a) => {
    const item = getItemById(a.itemId);
    const variant = item?.variants?.find((v) => v.id === a.variantId);
    const label = variant ? `${item?.name} (${variant.label})` : item?.name;
    return `${a.quantity}× ${label}`;
  });

  const verb =
    actionType === 'REMOVE' ? 'Removed' : actionType === 'UPDATE' ? 'Updated' : 'Added';
  return {
    actions,
    message: `${verb} ${lines.join(' and ')}.`,
  };
}

const SYSTEM_PROMPT = `You are the ordering assistant for "The Intelligent Bistro".
Parse the customer's message into cart actions. Respond with JSON only, no markdown.

Schema:
{
  "message": "friendly confirmation",
  "actions": [
    { "type": "ADD"|"REMOVE"|"UPDATE"|"CLEAR"|"VIEW_CART"|"VIEW_MENU"|"UNKNOWN", "itemId": "string?", "quantity": number?, "variantId": "string?", "lineId": "string?" }
  ]
}

Rules:
- Use exact itemId values from the menu.
- For sizes/variants set variantId (e.g. water large -> "large").
- Default quantity 1. Parse "two", "2", etc.
- CLEAR empties cart; VIEW_CART / VIEW_MENU for those intents.
- Multiple items -> multiple ADD actions.`;

async function parseWithAnthropic(message, context = {}) {
  const client = getAnthropicClient();
  if (!client) return null;

  const menu = getMenu();
  const menuSummary = menu.map((m) => ({
    itemId: m.id,
    name: m.name,
    variants: m.variants?.map((v) => ({ id: v.id, label: v.label })),
  }));

  const response = await client.messages.create({
    model: getAnthropicModel(),
    max_tokens: 1024,
    temperature: 0.2,
    system: `${SYSTEM_PROMPT}\n\nMenu:\n${JSON.stringify(menuSummary, null, 2)}`,
    messages: [
      {
        role: 'user',
        content: JSON.stringify({
          message,
          currentCart: context.cart ?? [],
        }),
      },
    ],
  });

  const raw = extractText(response);
  if (!raw) throw new Error('Empty AI response');

  const parsed = parseJsonFromText(raw);
  if (!Array.isArray(parsed.actions)) throw new Error('Invalid actions');

  return {
    message: parsed.message || 'Done.',
    actions: parsed.actions,
  };
}

async function parseOrderMessage(message, context = {}) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return parseWithRules(message);
  }

  try {
    const result = await parseWithAnthropic(message, context);
    if (result) return result;
  } catch (err) {
    console.error('Anthropic parse error:', err.message);
  }

  return parseWithRules(message);
}

module.exports = { parseOrderMessage, parseWithRules };
