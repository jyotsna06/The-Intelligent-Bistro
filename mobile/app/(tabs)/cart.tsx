import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { CartLineItem } from '../../src/components/CartLineItem';
import { useCartStore } from '../../src/store/cartStore';

export default function CartScreen() {
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore((s) => s.subtotal());
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const clearCart = useCartStore((s) => s.clearCart);

  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return (
    <SafeAreaView className="flex-1 bg-bistro-cream" edges={['top']}>
      <View className="flex-row items-center justify-between px-5 pb-2 pt-2">
        <View>
          <Text className="font-display text-3xl font-bold text-bistro-espresso">Your cart</Text>
          <Text className="mt-1 text-sm text-bistro-cocoa">
            {lines.length === 0 ? 'Nothing here yet' : `${lines.length} line items`}
          </Text>
        </View>
        {lines.length > 0 && (
          <Text onPress={clearCart} className="text-sm font-semibold text-bistro-terracotta">
            Clear
          </Text>
        )}
      </View>

      {lines.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="bag-outline" size={56} color="#E8DFD0" />
          <Text className="mt-4 text-center text-lg text-bistro-cocoa">
            Browse the menu or ask the assistant to start an order.
          </Text>
          <Text
            onPress={() => router.push('/chat')}
            className="mt-6 rounded-xl bg-bistro-espresso px-6 py-3 text-base font-semibold text-bistro-cream"
          >
            Open assistant
          </Text>
        </View>
      ) : (
        <>
          <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 16 }}>
            {lines.map((line) => (
              <CartLineItem
                key={line.lineId}
                line={line}
                onUpdateQuantity={(q) => updateQuantity(line.lineId, q)}
                onRemove={() => removeLine(line.lineId)}
              />
            ))}
          </ScrollView>

          <View className="border-t border-bistro-sand bg-white px-5 pb-6 pt-4">
            <View className="flex-row justify-between py-1">
              <Text className="text-bistro-cocoa">Subtotal</Text>
              <Text className="font-medium text-bistro-espresso">${subtotal.toFixed(2)}</Text>
            </View>
            <View className="flex-row justify-between py-1">
              <Text className="text-bistro-cocoa">Tax (8%)</Text>
              <Text className="font-medium text-bistro-espresso">${tax.toFixed(2)}</Text>
            </View>
            <View className="mt-2 flex-row justify-between border-t border-bistro-sand pt-3">
              <Text className="text-lg font-bold text-bistro-espresso">Total</Text>
              <Text className="text-lg font-bold text-bistro-terracotta">${total.toFixed(2)}</Text>
            </View>
            <View className="mt-4 rounded-xl bg-bistro-sage py-4">
              <Text className="text-center text-base font-semibold text-white">
                Place order (demo)
              </Text>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
