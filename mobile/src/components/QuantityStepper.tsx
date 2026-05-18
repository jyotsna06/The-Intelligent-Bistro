import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  quantity: number;
  onChange: (quantity: number) => void;
  compact?: boolean;
};

export function QuantityStepper({ quantity, onChange, compact }: Props) {
  const iconSize = compact ? 16 : 18;

  return (
    <View className="flex-row items-center rounded-full border border-bistro-sand bg-bistro-surface px-0.5 py-0.5 shadow-soft">
      <Pressable
        onPress={() => onChange(quantity - 1)}
        style={[styles.stepBtn, compact ? styles.stepBtnSm : styles.stepBtnMd]}
        accessibilityLabel="Decrease quantity"
      >
        <Ionicons name="remove" size={iconSize} color="#1C1008" />
      </Pressable>
      <Text style={[styles.qty, compact ? styles.qtySm : styles.qtyMd]}>{quantity}</Text>
      <Pressable
        onPress={() => onChange(quantity + 1)}
        style={[styles.stepBtn, compact ? styles.stepBtnSm : styles.stepBtnMd]}
        accessibilityLabel="Increase quantity"
      >
        <Ionicons name="add" size={iconSize} color="#1C1008" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
  },
  stepBtnSm: {
    width: 32,
    height: 32,
  },
  stepBtnMd: {
    width: 40,
    height: 40,
  },
  qty: {
    minWidth: 32,
    textAlign: 'center',
    fontWeight: '700',
    color: '#1C1008',
  },
  qtySm: {
    fontSize: 14,
  },
  qtyMd: {
    fontSize: 16,
  },
});
