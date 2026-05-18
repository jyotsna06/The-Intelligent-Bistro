import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
  listening?: boolean;
  size?: number;
  style?: ViewStyle;
};

export function IconCircleButton({
  icon,
  onPress,
  disabled = false,
  active = false,
  listening = false,
  size = 52,
  style,
}: Props) {
  const enabled = active && !disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2 },
        enabled ? styles.enabled : styles.disabled,
        style,
      ]}
    >
      <Ionicons name={icon} size={22} color={enabled ? '#FAF7F2' : '#7A6558'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  enabled: {
    backgroundColor: '#1C1008',
  },
  disabled: {
    backgroundColor: '#E5D9C8',
  },
});
