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
      className={`h-12 w-12 items-center justify-center rounded-full ${
        listening ? 'bg-bistro-terracotta' : 'border-2 border-bistro-terracotta bg-white'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      {listening && (
        <View className="absolute h-14 w-14 rounded-full border-2 border-bistro-terracotta/40" />
      )}
      <Ionicons
        name={listening ? 'stop' : 'mic'}
        size={22}
        color={listening ? '#fff' : '#C45C3E'}
      />
    </Pressable>
  );
}
