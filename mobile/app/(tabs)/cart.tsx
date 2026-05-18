import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { placeOrder } from '../../src/api/client';
import { CartLineItem } from '../../src/components/CartLineItem';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { useCartStore } from '../../src/store/cartStore';
import { useOrderStore } from '../../src/store/orderStore';
import type { CartLine } from '../../src/types';
import { buildLocalOrder } from '../../src/utils/buildLocalOrder';

async function submitOrder(lines: CartLine[]) {
  const payload = lines.map((line) => ({
    itemId: line.itemId,
    quantity: line.quantity,
    variantId: line.variantId,
  }));

  try {
    return await placeOrder(payload);
  } catch {
    return buildLocalOrder(lines);
  }
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore((s) => s.subtotal());
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const clearCart = useCartStore((s) => s.clearCart);
  const lastOrder = useOrderStore((s) => s.lastOrder);
  const setLastOrder = useOrderStore((s) => s.setLastOrder);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const tax = subtotal * 0.08;
  const total = subtotal + tax;
  const footerBottomPad = tabBarHeight + insets.bottom + 8;

  const handlePlaceOrder = async () => {
    if (lines.length === 0 || submitting) return;

    setSubmitError(null);
    setSubmitting(true);

    const snapshot = [...lines];

    try {
      const order = await submitOrder(snapshot);
      await setLastOrder(order);

      router.push({
        pathname: '/order-confirmation',
        params: { orderId: order.orderId },
      });

      clearCart();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not place your order. Please try again.';
      setSubmitError(message);
      Alert.alert('Order failed', message);
    } finally {
      setSubmitting(false);
    }
  };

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
        <View className="flex-1 items-center justify-center px-10" style={{ paddingBottom: footerBottomPad }}>
          <View className="mb-6 rounded-full bg-bistro-cream p-8 shadow-soft">
            <Ionicons name="bag-outline" size={52} color="#D9CBB5" />
          </View>
          <Text className="text-center font-display text-xl text-bistro-espresso">
            Your cart is empty
          </Text>
          <Text className="mt-2 text-center text-[15px] leading-6 text-bistro-muted">
            Browse the menu or ask the concierge to start an order.
          </Text>
          {lastOrder && (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/order-confirmation',
                  params: { orderId: lastOrder.orderId },
                })
              }
              style={styles.lastOrderBtn}
            >
              <Ionicons name="receipt-outline" size={18} color="#B55233" />
              <Text style={styles.lastOrderBtnText}>View order {lastOrder.orderId}</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => router.push('/chat')}
            className="mt-8 flex-row items-center rounded-2xl bg-bistro-espresso px-8 py-4 shadow-card active:opacity-90"
          >
            <Ionicons name="sparkles-outline" size={20} color="#FAF7F2" />
            <Text className="ml-2 text-[15px] font-bold text-bistro-ivory">Open assistant</Text>
          </Pressable>
        </View>
      ) : (
        <View className="flex-1">
          <ScrollView
            className="flex-1 px-5 pt-2"
            contentContainerStyle={{ paddingBottom: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            {lines.map((line) => (
              <CartLineItem
                key={line.lineId}
                line={line}
                onUpdateQuantity={(q) => updateQuantity(line.lineId, q)}
                onRemove={() => removeLine(line.lineId)}
              />
            ))}
          </ScrollView>

          <View
            className="border-t border-bistro-sand/50 bg-bistro-surface shadow-lift"
            style={{ paddingBottom: footerBottomPad }}
          >
            <View className="overflow-hidden rounded-t-[28px] px-6 pb-2 pt-5">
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
              {submitError && (
                <Text className="mt-3 text-center text-sm leading-5 text-bistro-terracotta">
                  {submitError}
                </Text>
              )}
              <Pressable
                onPress={handlePlaceOrder}
                disabled={submitting}
                style={[styles.placeOrderBtn, submitting && styles.placeOrderBtnDisabled]}
                accessibilityRole="button"
                accessibilityLabel="Place order"
              >
                {submitting ? (
                  <ActivityIndicator color="#FAF7F2" />
                ) : (
                  <>
                    <Text style={styles.placeOrderBtnText}>Place order</Text>
                    <Ionicons name="arrow-forward" size={20} color="#FAF7F2" style={{ marginLeft: 8 }} />
                  </>
                )}
              </Pressable>
              <Text className="mt-3 text-center text-xs text-bistro-muted">
                Demo checkout — no payment processed
              </Text>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  placeOrderBtn: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#B55233',
    paddingVertical: 16,
    minHeight: 52,
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  placeOrderBtnDisabled: {
    opacity: 0.7,
  },
  placeOrderBtnText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#FAF7F2',
  },
  lastOrderBtn: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5D9C8',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  lastOrderBtnText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
    color: '#B55233',
  },
});
