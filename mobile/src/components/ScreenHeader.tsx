import { ReactNode } from 'react';
import { Text, View } from 'react-native';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
};

export function ScreenHeader({ eyebrow, title, subtitle, right }: Props) {
  return (
    <View className="border-b border-bistro-sand/50 bg-bistro-surface/90 px-5 pb-4 pt-3">
      {eyebrow ? (
        <Text className="mb-1 text-[10px] font-bold uppercase tracking-[2.5px] text-bistro-terracotta">
          {eyebrow}
        </Text>
      ) : null}
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className="font-display text-[26px] font-bold leading-[32px] text-bistro-espresso">
            {title}
          </Text>
          {subtitle ? (
            <Text className="mt-1.5 text-sm leading-5 text-bistro-muted">{subtitle}</Text>
          ) : null}
        </View>
        {right}
      </View>
    </View>
  );
}
