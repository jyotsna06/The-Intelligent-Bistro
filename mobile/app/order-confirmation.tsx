import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { fetchOrder } from '../src/api/client';
import { useOrderStore } from '../src/store/orderStore';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function OrderConfirmationScreen() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const lastOrder = useOrderStore((s) => s.lastOrder);
  const setLastOrder = useOrderStore((s) => s.setLastOrder);

  const order = useMemo(() => {
    if (lastOrder && (!orderId || lastOrder.orderId === orderId)) return lastOrder;
    return null;
  }, [lastOrder, orderId]);

  useEffect(() => {
    if (order || !orderId) return;
    fetchOrder(orderId)
      .then(setLastOrder)
      .catch(() => {
        /* keep cached order if fetch fails */
      });
  }, [order, orderId, setLastOrder]);

  if (!order) {
    return (
      <SafeAreaView className="flex-1 bg-bistro-ivory" edges={['top', 'bottom']}>
        <View className="flex-1 items-center justify-center px-8">
          <ActivityIndicatorPlaceholder />
          <Text className="mt-4 text-sm text-bistro-muted">Loading your order…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const readyBy = new Date(
    new Date(order.createdAt).getTime() + order.estimatedReadyMinutes * 60_000
  );

  return (
    <SafeAreaView className="flex-1 bg-bistro-ivory" edges={['top', 'bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View className="items-center px-6 pt-6">
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={56} color="#5E7A62" />
          </View>
          <Text className="mt-5 font-display text-[28px] font-bold text-bistro-espresso">
            Order placed
          </Text>
          <Text className="mt-2 text-center text-base text-bistro-muted">
            Thank you — the kitchen has received your order.
          </Text>
        </View>

        <View className="mx-5 mt-8 rounded-3xl border border-bistro-sand/80 bg-bistro-card p-5 shadow-card">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-[11px] font-bold uppercase tracking-[2px] text-bistro-muted">
                Order number
              </Text>
              <Text className="mt-1 font-display text-2xl font-bold text-bistro-espresso">
                {order.orderId}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-[11px] font-bold uppercase tracking-[2px] text-bistro-muted">
                Est. ready
              </Text>
              <Text className="mt-1 text-lg font-bold text-bistro-terracotta">
                ~{order.estimatedReadyMinutes} min
              </Text>
            </View>
          </View>

          <View className="mt-4 rounded-2xl bg-bistro-cream/80 px-4 py-3">
            <View className="flex-row items-center">
              <Ionicons name="time-outline" size={18} color="#7A6558" />
              <Text className="ml-2 text-sm text-bistro-cocoa">
                Placed at {formatTime(order.createdAt)} · ready around{' '}
                {readyBy.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </Text>
            </View>
          </View>
        </View>

        <View className="mx-5 mt-5 rounded-3xl border border-bistro-sand/80 bg-bistro-surface p-5">
          <Text className="mb-3 text-[11px] font-bold uppercase tracking-[2px] text-bistro-muted">
            Items
          </Text>
          {order.lines.map((line) => (
            <View
              key={`${line.itemId}-${line.variantId ?? 'default'}`}
              className="mb-3 flex-row items-start justify-between border-b border-bistro-sand/40 pb-3 last:mb-0 last:border-b-0 last:pb-0"
            >
              <View className="mr-3 flex-1">
                <Text className="text-[15px] font-semibold text-bistro-espresso">{line.name}</Text>
                {line.variantLabel && (
                  <Text className="mt-0.5 text-xs text-bistro-terracotta">{line.variantLabel}</Text>
                )}
                <Text className="mt-0.5 text-xs text-bistro-muted">Qty {line.quantity}</Text>
              </View>
              <Text className="text-[15px] font-bold text-bistro-espresso">
                ${line.lineTotal.toFixed(2)}
              </Text>
            </View>
          ))}

          <View className="mt-4 border-t border-bistro-sand/60 pt-4">
            <View className="flex-row justify-between py-1">
              <Text className="text-sm text-bistro-muted">Subtotal</Text>
              <Text className="text-sm font-semibold text-bistro-espresso">
                ${order.subtotal.toFixed(2)}
              </Text>
            </View>
            <View className="flex-row justify-between py-1">
              <Text className="text-sm text-bistro-muted">
                Tax ({Math.round(order.taxRate * 100)}%)
              </Text>
              <Text className="text-sm font-semibold text-bistro-espresso">
                ${order.tax.toFixed(2)}
              </Text>
            </View>
            <View className="mt-2 flex-row justify-between rounded-2xl bg-bistro-espresso px-4 py-3">
              <Text className="font-semibold text-bistro-ivory/80">Total paid</Text>
              <Text className="font-display text-xl font-bold text-bistro-ivory">
                ${order.total.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="border-t border-bistro-sand/50 bg-bistro-surface px-5 pb-6 pt-4">
        <Pressable
          onPress={() => router.replace('/(tabs)')}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>Back to menu</Text>
        </Pressable>
        <Pressable onPress={() => router.replace('/(tabs)/cart')} style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>View cart</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function ActivityIndicatorPlaceholder() {
  return (
    <View className="h-14 w-14 items-center justify-center rounded-full bg-bistro-cream">
      <Ionicons name="hourglass-outline" size={28} color="#B55233" />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 24,
  },
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(94, 122, 98, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: '#B55233',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FAF7F2',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    marginTop: 12,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5D9C8',
  },
  secondaryBtnText: {
    color: '#4A3428',
    fontSize: 15,
    fontWeight: '600',
  },
});
