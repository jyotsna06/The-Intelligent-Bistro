import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { MenuItem } from '../types';
import { getMenuImageUrl, MENU_IMAGE_FALLBACK } from '../constants/menuImages';
import { useCartStore } from '../store/cartStore';

type Props = {
  item: MenuItem;
};

export function MenuItemCard({ item }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const [variantId, setVariantId] = useState(item.variants?.[0]?.id);

  const selectedVariant = item.variants?.find((v) => v.id === variantId);
  const displayPrice = item.price + (selectedVariant?.priceModifier ?? 0);
  const primaryUri = useMemo(
    () => getMenuImageUrl(item.id, item.imageUrl),
    [item.id, item.imageUrl]
  );
  const [imageUri, setImageUri] = useState(primaryUri);
  useEffect(() => {
    setImageUri(primaryUri);
  }, [primaryUri]);

  return (
    <View className="mb-4 overflow-hidden rounded-3xl border border-bistro-sand/80 bg-bistro-card shadow-card">
      <View className="flex-row p-3">
        <Image
          key={imageUri}
          source={{ uri: imageUri }}
          className="h-[88px] w-[88px] rounded-2xl bg-bistro-cream"
          style={{ width: 88, height: 88, borderRadius: 16 }}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          accessibilityLabel={item.name}
          onError={() => {
            const fallback = MENU_IMAGE_FALLBACK[item.id];
            if (fallback && imageUri !== fallback) setImageUri(fallback);
          }}
        />
        <View className="ml-3 flex-1 justify-center">
          <View className="flex-row items-start justify-between gap-2">
            <Text
              className="flex-1 font-display text-[17px] font-semibold leading-6 text-bistro-espresso"
              numberOfLines={2}
            >
              {item.name}
            </Text>
            <View className="rounded-xl bg-bistro-cream px-2.5 py-1">
              <Text className="text-[15px] font-bold text-bistro-terracotta">
                ${displayPrice.toFixed(2)}
              </Text>
            </View>
          </View>
          <Text className="mt-1.5 text-[13px] leading-5 text-bistro-muted" numberOfLines={2}>
            {item.description}
          </Text>
          {item.tags.includes('popular') && (
            <View className="mt-2 flex-row items-center self-start rounded-full border border-bistro-gold/30 bg-bistro-gold/15 px-2 py-0.5">
              <Ionicons name="star" size={10} color="#C4A035" />
              <Text className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-bistro-cocoa">
                Chef's pick
              </Text>
            </View>
          )}
        </View>
      </View>

      {item.variants && item.variants.length > 0 && (
        <View className="flex-row flex-wrap gap-2 border-t border-bistro-sand/40 px-3 pb-1 pt-3">
          {item.variants.map((v) => {
            const active = variantId === v.id;
            return (
              <Pressable
                key={v.id}
                onPress={() => setVariantId(v.id)}
                className={`rounded-full px-3.5 py-2 ${
                  active
                    ? 'bg-bistro-espresso'
                    : 'border border-bistro-sand bg-bistro-surface'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active ? 'text-bistro-ivory' : 'text-bistro-cocoa'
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
        className="mx-3 mb-3 mt-2 flex-row items-center justify-center rounded-2xl bg-bistro-terracotta py-3.5 shadow-soft active:opacity-90"
      >
        <Ionicons name="add" size={20} color="#FAF7F2" />
        <Text className="ml-2 text-[15px] font-bold tracking-wide text-bistro-ivory">
          Add to cart
        </Text>
      </Pressable>
    </View>
  );
}
