/**
 * Food photos (Pexels CDN — reliable direct links).
 * Kept in sync with backend/src/data/menu.js
 */
export const MENU_IMAGE_FALLBACK: Record<string, string> = {
  'spicy-chicken-sandwich':
    'https://images.pexels.com/photos/1633578/pexels-photo-1633578.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  'classic-burger':
    'https://images.pexels.com/photos/70497/pexels-photo-70497.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  'margherita-flatbread':
    'https://images.pexels.com/photos/1146760/pexels-photo-1146760.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  'caesar-salad':
    'https://images.pexels.com/photos/1213710/pexels-photo-1213710.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  'truffle-fries':
    'https://images.pexels.com/photos/1893556/pexels-photo-1893556.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  water:
    'https://images.pexels.com/photos/416528/pexels-photo-416528.jpeg?auto=compress&cs=tinysrgb&w=480&h=480&fit=crop',
  lemonade:
    'https://images.unsplash.com/photo-1690983319841-ef2559d164b5?w=480&h=480&fit=crop&q=80',
  'iced-coffee':
    'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=480&h=480&fit=crop&q=80',
  'chocolate-lava-cake':
    'https://images.unsplash.com/photo-1673551490812-eaee2e9bf0ef?w=480&h=480&fit=crop&q=80',
};

const DEFAULT_IMAGE = MENU_IMAGE_FALLBACK['classic-burger'];

export function getMenuImageUrl(itemId: string, imageUrl?: string): string {
  // Prefer curated fallbacks (known-good); API URL as secondary
  return MENU_IMAGE_FALLBACK[itemId] || imageUrl || DEFAULT_IMAGE;
}
