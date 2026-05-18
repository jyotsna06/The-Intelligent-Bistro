import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  quantity: number;
  onChange: (quantity: number) => void;
  compact?: boolean;
};

export function QuantityStepper({ quantity, onChange, compact }: Props) {
  return (
    <View className="flex-row items-center rounded-full bg-bistro-sand/60">
      <Pressable
        onPress={() => onChange(quantity - 1)}
        className={`items-center justify-center ${compact ? 'h-8 w-8' : 'h-10 w-10'}`}
        accessibilityLabel="Decrease quantity"
      >
        <Ionicons name="remove" size={compact ? 16 : 18} color="#2C1810" />
      </Pressable>
      <Text
        className={`min-w-[28px] text-center font-semibold text-bistro-espresso ${compact ? 'text-sm' : 'text-base'}`}
      >
        {quantity}
      </Text>
      <Pressable
        onPress={() => onChange(quantity + 1)}
        className={`items-center justify-center ${compact ? 'h-8 w-8' : 'h-10 w-10'}`}
        accessibilityLabel="Increase quantity"
      >
        <Ionicons name="add" size={compact ? 16 : 18} color="#2C1810" />
      </Pressable>
    </View>
  );
}
