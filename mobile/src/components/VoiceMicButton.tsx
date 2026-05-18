import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  listening: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function VoiceMicButton({ listening, disabled, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={listening ? 'Stop listening' : 'Start voice order'}
      className={`h-[52px] w-[52px] items-center justify-center rounded-full shadow-soft ${
        listening
          ? 'bg-bistro-terracotta'
          : 'border-2 border-bistro-terracotta/30 bg-bistro-surface'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      {listening && (
        <View className="absolute h-[60px] w-[60px] rounded-full border-2 border-bistro-terracotta/25" />
      )}
      <Ionicons
        name={listening ? 'stop' : 'mic'}
        size={24}
        color={listening ? '#FAF7F2' : '#B55233'}
      />
    </Pressable>
  );
}
