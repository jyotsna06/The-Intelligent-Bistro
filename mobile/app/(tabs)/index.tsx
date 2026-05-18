import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE_URL, fetchMenu } from '../../src/api/client';
import { BistroLogo } from '../../src/components/BistroLogo';
import { MenuItemCard } from '../../src/components/MenuItemCard';
import { ScreenHeader } from '../../src/components/ScreenHeader';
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
    <SafeAreaView className="flex-1 bg-bistro-ivory" edges={['top']}>
      <ScreenHeader
        eyebrow="The Intelligent Bistro"
        title="Today's Menu"
        subtitle="Seasonal plates · craft drinks · AI ordering"
        right={<BistroLogo />}
      />

      <View className="px-5 pb-2 pt-3">
        <View className="flex-row items-center rounded-2xl border border-bistro-sand/80 bg-bistro-surface px-4 shadow-soft">
          <Ionicons name="search-outline" size={20} color="#7A6558" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search dishes, drinks…"
            placeholderTextColor="#7A6558"
            className="ml-3 flex-1 py-3.5 text-[15px] text-bistro-espresso"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={20} color="#D9CBB5" />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-4"
          contentContainerStyle={{ gap: 8, paddingRight: 8 }}
        >
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                className={`rounded-full px-4 py-2.5 ${
                  active
                    ? 'bg-bistro-espresso shadow-soft'
                    : 'border border-bistro-sand bg-bistro-surface'
                }`}
              >
                <Text
                  className={`text-[13px] font-semibold ${
                    active ? 'text-bistro-ivory' : 'text-bistro-cocoa'
                  }`}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#B55233" />
          <Text className="mt-4 text-sm text-bistro-muted">Preparing your menu…</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="mb-4 rounded-full bg-bistro-terracotta/10 p-5">
            <Ionicons name="cloud-offline-outline" size={40} color="#B55233" />
          </View>
          <Text className="text-center text-base leading-6 text-bistro-cocoa">{error}</Text>
          <Pressable
            onPress={() => {
              setLoading(true);
              load();
            }}
            className="mt-6 rounded-2xl bg-bistro-terracotta px-8 py-3.5 shadow-soft active:opacity-90"
          >
            <Text className="text-[15px] font-bold text-bistro-ivory">Try again</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5"
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={{ paddingBottom: 28 }}
        >
          {grouped.map(([cat, catItems]) => (
            <View key={cat} className="mb-1">
              <View className="mb-3 mt-5 flex-row items-center">
                <View className="mr-3 h-px flex-1 bg-bistro-sand" />
                <Text className="text-[11px] font-bold uppercase tracking-[2px] text-bistro-muted">
                  {cat}
                </Text>
                <View className="ml-3 h-px flex-1 bg-bistro-sand" />
              </View>
              {catItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </View>
          ))}
          {filtered.length === 0 && (
            <View className="items-center py-16">
              <Ionicons name="search-outline" size={40} color="#D9CBB5" />
              <Text className="mt-3 text-base text-bistro-muted">No dishes match your search</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
