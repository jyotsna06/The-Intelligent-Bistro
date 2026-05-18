import { Text, View } from 'react-native';

type Props = {
  size?: 'sm' | 'md';
};

export function BistroLogo({ size = 'md' }: Props) {
  const box = size === 'sm' ? 'h-11 w-11' : 'h-14 w-14';
  const letter = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <View className="items-center">
      <View
        className={`${box} items-center justify-center rounded-2xl border border-bistro-terracotta/30 bg-bistro-espresso shadow-soft`}
      >
        <Text className={`font-display font-bold text-bistro-ivory ${letter}`}>IB</Text>
      </View>
      <View className="mt-1.5 h-[3px] w-8 rounded-full bg-bistro-terracotta" />
    </View>
  );
}
