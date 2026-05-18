/** @typedef {{ id: string; name: string; description: string; price: number; category: string; tags: string[]; imageUrl: string; variants?: { id: string; label: string; priceModifier: number }[] }} MenuItem */

/** @type {MenuItem[]} */
const menu = [
  {
    id: 'spicy-chicken-sandwich',
    name: 'Spicy Chicken Sandwich',
    description: 'Crispy chicken, house slaw, chipotle aioli on brioche.',
    price: 12.5,
    category: 'Mains',
    tags: ['spicy', 'chicken', 'sandwich', 'popular'],
    imageUrl:
      'https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  },
  {
    id: 'classic-burger',
    name: 'Classic Bistro Burger',
    description: 'Angus beef, aged cheddar, pickles, secret sauce.',
    price: 14.0,
    category: 'Mains',
    tags: ['burger', 'beef', 'popular'],
    imageUrl:
      'https://images.pexels.com/photos/70497/pexels-photo-70497.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  },
  {
    id: 'margherita-flatbread',
    name: 'Margherita Flatbread',
    description: 'San Marzano tomato, fresh mozzarella, basil.',
    price: 11.0,
    category: 'Mains',
    tags: ['vegetarian', 'pizza', 'flatbread'],
    imageUrl:
      'https://images.pexels.com/photos/1146760/pexels-photo-1146760.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  },
  {
    id: 'caesar-salad',
    name: 'Caesar Salad',
    description: 'Romaine, parmesan crisps, garlic croutons.',
    price: 9.5,
    category: 'Starters',
    tags: ['salad', 'starter'],
    imageUrl:
      'https://images.pexels.com/photos/1213710/pexels-photo-1213710.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
    variants: [{ id: 'chicken', label: 'Add grilled chicken', priceModifier: 4 }],
  },
  {
    id: 'truffle-fries',
    name: 'Truffle Fries',
    description: 'Hand-cut fries, truffle oil, parmesan.',
    price: 7.5,
    category: 'Sides',
    tags: ['fries', 'side', 'truffle'],
    imageUrl:
      'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  },
  {
    id: 'water',
    name: 'Still Water',
    description: 'Chilled spring water.',
    price: 2.5,
    category: 'Drinks',
    tags: ['water', 'drink'],
    imageUrl:
      'https://images.pexels.com/photos/416528/pexels-photo-416528.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
    variants: [
      { id: 'small', label: 'Small', priceModifier: 0 },
      { id: 'large', label: 'Large', priceModifier: 1 },
    ],
  },
  {
    id: 'lemonade',
    name: 'House Lemonade',
    description: 'Fresh-squeezed lemons, mint.',
    price: 4.0,
    category: 'Drinks',
    tags: ['lemonade', 'drink'],
    imageUrl:
      'https://images.unsplash.com/photo-1690983319841-ef2559d164b5?w=480&h=480&fit=crop&q=80',
    variants: [
      { id: 'small', label: 'Small', priceModifier: 0 },
      { id: 'large', label: 'Large', priceModifier: 1.5 },
    ],
  },
  {
    id: 'iced-coffee',
    name: 'Iced Coffee',
    description: 'Cold brew, oat milk optional.',
    price: 4.5,
    category: 'Drinks',
    tags: ['coffee', 'drink', 'caffeine'],
    imageUrl:
      'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=480&h=480&fit=crop&q=80',
  },
  {
    id: 'chocolate-lava-cake',
    name: 'Chocolate Lava Cake',
    description: 'Warm center, vanilla bean gelato.',
    price: 8.0,
    category: 'Desserts',
    tags: ['dessert', 'chocolate', 'cake'],
    imageUrl:
      'https://images.unsplash.com/photo-1673551490812-eaee2e9bf0ef?w=480&h=480&fit=crop&q=80',
  },
];

function getMenu() {
  return menu;
}

function getItemById(id) {
  return menu.find((item) => item.id === id) ?? null;
}

function findItemsByQuery(query) {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  return menu
    .map((item) => {
      const haystack = [
        item.name,
        item.description,
        item.category,
        ...item.tags,
        ...(item.variants?.map((v) => v.label) ?? []),
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      if (haystack.includes(q)) score += 10;
      for (const tag of item.tags) {
        if (q.includes(tag) || tag.includes(q)) score += 5;
      }
      const words = q.split(/\s+/).filter(Boolean);
      for (const word of words) {
        if (haystack.includes(word)) score += 2;
      }
      if (item.name.toLowerCase().includes(q)) score += 8;
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

module.exports = { getMenu, getItemById, findItemsByQuery };
