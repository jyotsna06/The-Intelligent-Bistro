import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import type { CartLine } from '../types';
import { getMenuImageUrl, MENU_IMAGE_FALLBACK } from '../constants/menuImages';
import { useCartStore } from '../store/cartStore';
import { QuantityStepper } from './QuantityStepper';

type Props = {
  line: CartLine;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
};

export function CartLineItem({ line, onUpdateQuantity, onRemove }: Props) {
  const menuItem = useCartStore((s) => s.menuById[line.itemId]);
  const primaryUri = getMenuImageUrl(line.itemId, menuItem?.imageUrl);
  const [imageUri, setImageUri] = useState(primaryUri);
  useEffect(() => {
    setImageUri(primaryUri);
  }, [primaryUri]);
  const lineTotal = line.unitPrice * line.quantity;

  return (
    <View className="mb-3 overflow-hidden rounded-3xl border border-bistro-sand/70 bg-bistro-card shadow-soft">
      <View className="flex-row p-3">
        <Image
          key={imageUri}
          source={{ uri: imageUri }}
          style={{ width: 72, height: 72, borderRadius: 14 }}
          className="rounded-2xl bg-bistro-cream"
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          accessibilityLabel={line.name}
          onError={() => {
            const fallback = MENU_IMAGE_FALLBACK[line.itemId];
            if (fallback && imageUri !== fallback) setImageUri(fallback);
          }}
        />
        <View className="ml-3 flex-1">
          <Text className="text-[16px] font-semibold text-bistro-espresso" numberOfLines={1}>
            {line.name}
          </Text>
          {line.variantLabel ? (
            <Text className="mt-0.5 text-xs font-medium text-bistro-terracotta">
              {line.variantLabel}
            </Text>
          ) : null}
          <Text className="mt-1 text-xs text-bistro-muted">
            ${line.unitPrice.toFixed(2)} each
          </Text>
          <View className="mt-2.5 self-start">
            <QuantityStepper
              quantity={line.quantity}
              onChange={onUpdateQuantity}
              compact
            />
          </View>
        </View>
        <View className="items-end justify-between pl-1">
          <Pressable
            onPress={onRemove}
            hitSlop={10}
            className="rounded-full bg-bistro-cream p-2"
            accessibilityLabel="Remove item"
          >
            <Ionicons name="trash-outline" size={18} color="#B55233" />
          </Pressable>
          <Text className="text-lg font-bold text-bistro-espresso">${lineTotal.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}
