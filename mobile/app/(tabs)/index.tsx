import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE_URL, fetchMenu } from '../../src/api/client';
import { MenuItemCard } from '../../src/components/MenuItemCard';
import { useCartStore } from '../../src/store/cartStore';
import type { MenuItem } from '../../src/types';

export default function MenuScreen() {
  const setMenu = useCartStore((s) => s.setMenu);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | 'All'>('All');

  const load = useCallback(async () => {
    setError(null);
    try {
      const menu = await fetchMenu();
      setItems(menu);
      setMenu(menu);
    } catch {
      setError(
        `Could not reach the bistro server at ${API_BASE_URL}. Start the backend (port 3001) and ensure your phone is on the same Wi‑Fi.`
      );
    } finally {
      setLoading(false);
    }
  }, [setMenu]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category))];
    return ['All', ...cats];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [items, query, category]);

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <SafeAreaView className="flex-1 bg-bistro-cream" edges={['top']}>
      <View className="px-5 pb-2 pt-2">
        <Text className="font-display text-3xl font-bold text-bistro-espresso">
          The Intelligent Bistro
        </Text>
        <Text className="mt-1 text-base text-bistro-cocoa">
          Seasonal plates · Craft drinks · AI ordering
        </Text>

        <View className="mt-4 flex-row items-center rounded-xl border border-bistro-sand bg-white px-3">
          <Ionicons name="search" size={20} color="#5C3D2E" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search menu..."
            placeholderTextColor="#5C3D2E99"
            className="ml-2 flex-1 py-3 text-base text-bistro-espresso"
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3"
          contentContainerStyle={{ gap: 8 }}
        >
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <Text
                key={cat}
                onPress={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  active
                    ? 'bg-bistro-espresso text-bistro-cream'
                    : 'bg-bistro-sand/70 text-bistro-cocoa'
                }`}
              >
                {cat}
              </Text>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#C45C3E" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="cloud-offline-outline" size={48} color="#C45C3E" />
          <Text className="mt-4 text-center text-base text-bistro-cocoa">{error}</Text>
          <Text
            onPress={() => {
              setLoading(true);
              load();
            }}
            className="mt-4 text-base font-semibold text-bistro-terracotta"
          >
            Try again
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5"
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {grouped.map(([cat, catItems]) => (
            <View key={cat} className="mb-2">
              <Text className="mb-3 mt-4 text-xs font-bold uppercase tracking-widest text-bistro-cocoa/70">
                {cat}
              </Text>
              {catItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
