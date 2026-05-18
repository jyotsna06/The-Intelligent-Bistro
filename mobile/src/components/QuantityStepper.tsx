import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  quantity: number;
  onChange: (quantity: number) => void;
  compact?: boolean;
};

export function QuantityStepper({ quantity, onChange, compact }: Props) {
  const size = compact ? 'h-8 w-8' : 'h-10 w-10';
  const iconSize = compact ? 16 : 18;

  return (
    <View className="flex-row items-center rounded-full border border-bistro-sand bg-bistro-surface px-0.5 py-0.5 shadow-soft">
      <Pressable
        onPress={() => onChange(quantity - 1)}
        className={`${size} items-center justify-center rounded-full active:bg-bistro-cream`}
        accessibilityLabel="Decrease quantity"
      >
        <Ionicons name="remove" size={iconSize} color="#1C1008" />
      </Pressable>
      <Text
        className={`min-w-[32px] text-center font-bold text-bistro-espresso ${
          compact ? 'text-sm' : 'text-base'
        }`}
      >
        {quantity}
      </Text>
      <Pressable
        onPress={() => onChange(quantity + 1)}
        className={`${size} items-center justify-center rounded-full active:bg-bistro-cream`}
        accessibilityLabel="Increase quantity"
      >
        <Ionicons name="add" size={iconSize} color="#1C1008" />
      </Pressable>
    </View>
  );
}
