import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MenuItem } from '../types';
import { useCartStore } from '../store/cartStore';

type Props = {
  item: MenuItem;
};

export function MenuItemCard({ item }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const [variantId, setVariantId] = useState(item.variants?.[0]?.id);

  const selectedVariant = item.variants?.find((v) => v.id === variantId);
  const displayPrice = item.price + (selectedVariant?.priceModifier ?? 0);

  return (
    <View className="mb-4 overflow-hidden rounded-2xl border border-bistro-sand bg-white shadow-sm">
      <View className="border-b border-bistro-sand/80 bg-bistro-cream px-4 py-3">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="font-display text-lg font-semibold text-bistro-espresso">
              {item.name}
            </Text>
            <Text className="mt-1 text-sm leading-5 text-bistro-cocoa/90">
              {item.description}
            </Text>
          </View>
          <Text className="text-lg font-bold text-bistro-terracotta">
            ${displayPrice.toFixed(2)}
          </Text>
        </View>
        {item.tags.includes('popular') && (
          <View className="mt-2 self-start rounded-full bg-bistro-gold/25 px-2 py-0.5">
            <Text className="text-xs font-medium text-bistro-cocoa">Popular</Text>
          </View>
        )}
      </View>

      {item.variants && item.variants.length > 0 && (
        <View className="flex-row flex-wrap gap-2 px-4 pt-3">
          {item.variants.map((v) => {
            const active = variantId === v.id;
            return (
              <Pressable
                key={v.id}
                onPress={() => setVariantId(v.id)}
                className={`rounded-full border px-3 py-1.5 ${
                  active
                    ? 'border-bistro-terracotta bg-bistro-terracotta'
                    : 'border-bistro-sand bg-white'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    active ? 'text-white' : 'text-bistro-cocoa'
                  }`}
                >
                  {v.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <Pressable
        onPress={() => addItem(item.id, 1, variantId)}
        className="mx-4 mb-4 mt-3 flex-row items-center justify-center rounded-xl bg-bistro-espresso py-3 active:opacity-90"
      >
        <Ionicons name="add-circle-outline" size={20} color="#F7F2EA" />
        <Text className="ml-2 text-base font-semibold text-bistro-cream">Add to cart</Text>
      </Pressable>
    </View>
  );
}
