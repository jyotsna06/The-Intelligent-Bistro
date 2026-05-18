import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { CartLineItem } from '../../src/components/CartLineItem';
import { ScreenHeader } from '../../src/components/ScreenHeader';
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
    <SafeAreaView className="flex-1 bg-bistro-ivory" edges={['top']}>
      <ScreenHeader
        eyebrow="Your order"
        title="Cart"
        subtitle={
          lines.length === 0
            ? 'Nothing here yet'
            : `${lines.length} item${lines.length === 1 ? '' : 's'} · ready to checkout`
        }
        right={
          lines.length > 0 ? (
            <Pressable onPress={clearCart} hitSlop={8} className="rounded-full bg-bistro-cream px-3 py-2">
              <Text className="text-xs font-bold uppercase tracking-wide text-bistro-terracotta">
                Clear
              </Text>
            </Pressable>
          ) : undefined
        }
      />

      {lines.length === 0 ? (
        <View className="flex-1 items-center justify-center px-10">
          <View className="mb-6 rounded-full bg-bistro-cream p-8 shadow-soft">
            <Ionicons name="bag-outline" size={52} color="#D9CBB5" />
          </View>
          <Text className="text-center font-display text-xl text-bistro-espresso">
            Your cart is empty
          </Text>
          <Text className="mt-2 text-center text-[15px] leading-6 text-bistro-muted">
            Browse the menu or ask the concierge to start an order.
          </Text>
          <Pressable
            onPress={() => router.push('/chat')}
            className="mt-8 flex-row items-center rounded-2xl bg-bistro-espresso px-8 py-4 shadow-card active:opacity-90"
          >
            <Ionicons name="sparkles-outline" size={20} color="#FAF7F2" />
            <Text className="ml-2 text-[15px] font-bold text-bistro-ivory">Open assistant</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView className="flex-1 px-5 pt-2" contentContainerStyle={{ paddingBottom: 20 }}>
            {lines.map((line) => (
              <CartLineItem
                key={line.lineId}
                line={line}
                onUpdateQuantity={(q) => updateQuantity(line.lineId, q)}
                onRemove={() => removeLine(line.lineId)}
              />
            ))}
          </ScrollView>

          <View className="overflow-hidden rounded-t-[28px] border-t border-bistro-sand/50 bg-bistro-surface shadow-lift">
            <View className="px-6 pb-8 pt-5">
              <Text className="mb-4 text-[11px] font-bold uppercase tracking-[2px] text-bistro-muted">
                Order summary
              </Text>
              <View className="flex-row justify-between py-2">
                <Text className="text-[15px] text-bistro-muted">Subtotal</Text>
                <Text className="text-[15px] font-semibold text-bistro-espresso">
                  ${subtotal.toFixed(2)}
                </Text>
              </View>
              <View className="flex-row justify-between py-2">
                <Text className="text-[15px] text-bistro-muted">Tax (8%)</Text>
                <Text className="text-[15px] font-semibold text-bistro-espresso">
                  ${tax.toFixed(2)}
                </Text>
              </View>
              <View className="mt-3 flex-row items-center justify-between rounded-2xl bg-bistro-espresso px-4 py-4">
                <Text className="text-base font-semibold text-bistro-ivory/80">Total</Text>
                <Text className="font-display text-2xl font-bold text-bistro-ivory">
                  ${total.toFixed(2)}
                </Text>
              </View>
              <Pressable className="mt-5 flex-row items-center justify-center rounded-2xl bg-bistro-terracotta py-4 shadow-card active:opacity-90">
                <Text className="text-[16px] font-bold tracking-wide text-bistro-ivory">
                  Place order
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#FAF7F2" style={{ marginLeft: 8 }} />
              </Pressable>
              <Text className="mt-3 text-center text-xs text-bistro-muted">
                Demo checkout — no payment processed
              </Text>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
