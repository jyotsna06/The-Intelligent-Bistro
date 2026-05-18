import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { CartLine } from '../types';
import { QuantityStepper } from './QuantityStepper';

type Props = {
  line: CartLine;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
};

export function CartLineItem({ line, onUpdateQuantity, onRemove }: Props) {
  const lineTotal = line.unitPrice * line.quantity;

  return (
    <View className="mb-3 flex-row rounded-2xl border border-bistro-sand bg-white p-4">
      <View className="flex-1">
        <Text className="text-base font-semibold text-bistro-espresso">{line.name}</Text>
        {line.variantLabel && (
          <Text className="mt-0.5 text-sm text-bistro-cocoa">{line.variantLabel}</Text>
        )}
        <Text className="mt-1 text-sm text-bistro-cocoa/80">
          ${line.unitPrice.toFixed(2)} each
        </Text>
        <View className="mt-3">
          <QuantityStepper
            quantity={line.quantity}
            onChange={onUpdateQuantity}
            compact
          />
        </View>
      </View>
      <View className="items-end justify-between">
        <Pressable onPress={onRemove} hitSlop={8} accessibilityLabel="Remove item">
          <Ionicons name="trash-outline" size={20} color="#C45C3E" />
        </Pressable>
        <Text className="text-lg font-bold text-bistro-terracotta">
          ${lineTotal.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}
